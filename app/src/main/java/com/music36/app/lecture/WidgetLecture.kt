package com.music36.app.lecture

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapShader
import android.graphics.Canvas
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Shader
import android.os.Build
import android.os.Bundle
import android.util.SizeF
import android.view.KeyEvent
import android.view.View
import android.widget.RemoteViews
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import com.music36.app.MainActivity
import com.music36.app.Music36App
import com.music36.app.R
import com.music36.app.data.Depot
import com.music36.app.visuels.LecteurDImages
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** Ce que montre le widget. [pochette] : une adresse, ou `null` pour la note de musique. */
data class EtatWidget(val titre: String, val artiste: String, val pochette: String?, val enLecture: Boolean)

/** Les boutons du widget. */
enum class Touche(val bouton: Int) {
    PRECEDENT(R.id.widget_precedent), LIRE(R.id.widget_lire), SUIVANT(R.id.widget_suivant);

    val action get() = "com.music36.app.widget.$name"
}

/**
 * Le lien entre les boutons du widget et la lecture. ⚠️ Fil principal seulement.
 *
 * Tant que le service vit, il donne ici son lecteur. Sinon, un bouton le réveille comme le ferait un casque, et
 * [saut] lui dit de combien de titres s'écarter de celui d'hier.
 */
object Telecommande {
    var lecteur: (() -> Player?)? = null
    var saut = 0

    /** Rend faux si rien n'est chargé : il faut alors réveiller la file d'hier. */
    fun presser(t: Touche): Boolean {
        val l = lecteur?.invoke()?.takeIf { it.mediaItemCount > 0 } ?: return false
        when (t) {
            Touche.PRECEDENT -> l.seekToPrevious()
            Touche.SUIVANT -> l.seekToNext()
            Touche.LIRE -> if (l.playWhenReady && l.playbackState != Player.STATE_ENDED) l.pause() else {
                if (l.playbackState == Player.STATE_IDLE) l.prepare()
                if (l.playbackState == Player.STATE_ENDED) l.seekToDefaultPosition()
                l.play()
            }
        }
        return true
    }
}

/** Le titre en cours, sa pochette et trois boutons, sur l'écran d'accueil du téléphone. */
@UnstableApi
class WidgetLecture : AppWidgetProvider() {

    override fun onReceive(contexte: Context, demande: Intent) {
        val touche = Touche.entries.find { it.action == demande.action } ?: return super.onReceive(contexte, demande)
        if (Telecommande.presser(touche)) return
        Telecommande.saut = when (touche) { Touche.PRECEDENT -> -1; Touche.SUIVANT -> 1; else -> 0 }
        val appui = Intent(Intent.ACTION_MEDIA_BUTTON)
            .putExtra(Intent.EXTRA_KEY_EVENT, KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_MEDIA_PLAY))
        BoutonDuCasque().onReceive(contexte, appui)
    }

    override fun onUpdate(contexte: Context, gestionnaire: AppWidgetManager, ids: IntArray) {
        val application = contexte.applicationContext as Music36App
        // Le service connaît le titre en cours ; sans lui, celui d'hier.
        // Au démarrage du téléphone, Android peut refermer l'application dès ce rappel terminé.
        val attente = runCatching { goAsync() }.getOrNull()
        application.portee.launch(Dispatchers.IO) {
            try {
                montrer(application, courant() ?: dHier(application))
            } finally {
                attente?.finish()
            }
        }
    }

    override fun onAppWidgetOptionsChanged(
        contexte: Context, gestionnaire: AppWidgetManager, id: Int, options: Bundle
    ) = onUpdate(contexte, gestionnaire, intArrayOf(id))

    companion object {
        private const val COTE = 384
        private var travail: Job? = null

        private fun gestionnaire(c: Context): AppWidgetManager? = AppWidgetManager.getInstance(c)
        private fun composant(c: Context) = ComponentName(c, WidgetLecture::class.java)
        private fun poses(c: Context): IntArray = gestionnaire(c)?.getAppWidgetIds(composant(c)) ?: IntArray(0)

        /** L'écran d'accueil sait-il recevoir un widget proposé par une application ? */
        fun posable(c: Context): Boolean = gestionnaire(c)?.isRequestPinAppWidgetSupported == true

        /** Demande à l'écran d'accueil de poser le widget : c'est lui qui montre la confirmation. */
        fun proposer(c: Context) { gestionnaire(c)?.requestPinAppWidget(composant(c), null, null) }

        /** Ce que joue un lecteur. */
        internal fun etatDe(l: Player): EtatWidget? = l.currentMediaItem?.mediaMetadata?.let { m ->
            EtatWidget(
                m.title?.toString().orEmpty(), m.artist?.toString().orEmpty(), m.artworkUri?.toString(),
                l.playWhenReady && l.playbackState != Player.STATE_ENDED
            )
        }

        private suspend fun courant(): EtatWidget? = withContext(Dispatchers.Main) {
            Telecommande.lecteur?.invoke()?.let(::etatDe)
        }

        private suspend fun dHier(a: Music36App): EtatWidget? {
            val r = a.reglages.flux.first()
            val uri = r.fileMemorisee.split(Depot.SEPARATEUR_FILE).getOrNull(r.indexMemorise)?.takeIf { it.isNotEmpty() }
            val piste = uri?.let { a.base.pistes().parUri(it) } ?: return null
            return EtatWidget(piste.titre, piste.artiste, piste.pochette, false)
        }

        /**
         * Redessine après un changement. Un saut de titre en annonce plusieurs d'affilée : seul le dernier compte.
         * ⚠️ Fil principal.
         */
        fun suivre(a: Music36App, etat: EtatWidget?) {
            travail?.cancel()
            travail = a.portee.launch(Dispatchers.IO) {
                delay(200)
                montrer(a, etat)
            }
        }

        private fun montrer(c: Context, etat: EtatWidget?) {
            val ids = poses(c)
            if (ids.isEmpty()) return
            val image = etat?.pochette?.let { arrondir(lire(c, it)) }
            for (id in ids) {
                val vues = pourLaPlace(c, etat, image, gestionnaire(c)?.getAppWidgetOptions(id) ?: Bundle())
                runCatching { gestionnaire(c)?.updateAppWidget(id, vues) }
            }
        }

        private fun lire(c: Context, adresse: String): Bitmap? = LecteurDImages(c, COTE).run {
            lire(adresse, COTE).also { fermer() }
        }

        /** Un carré aux coins ronds, pris au milieu de l'image. */
        internal fun arrondir(image: Bitmap?): Bitmap? {
            val cote = minOf(image?.width ?: return null, image.height)
            val sortie = Bitmap.createBitmap(cote, cote, Bitmap.Config.ARGB_8888)
            val p = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                shader = BitmapShader(image, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP).apply {
                    setLocalMatrix(Matrix().apply { setTranslate((cote - image.width) / 2f, (cote - image.height) / 2f) })
                }
            }
            Canvas(sortie).drawRoundRect(0f, 0f, cote.toFloat(), cote.toFloat(), cote * 0.14f, cote * 0.14f, p)
            return sortie
        }

        /** Depuis Android 12, l'écran d'accueil choisit lui-même la présentation qui va à la place donnée. */
        private fun pourLaPlace(c: Context, etat: EtatWidget?, image: Bitmap?, options: Bundle): RemoteViews {
            if (Build.VERSION.SDK_INT >= 31) return RemoteViews(
                Forme.entries.associate { SizeF(it.large, it.haut) to dessiner(c, etat, image, it) }
            )
            return dessiner(c, etat, image, Forme.pour(
                options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250).toFloat(),
                options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 48).toFloat()
            ))
        }

        internal fun dessiner(c: Context, etat: EtatWidget?, image: Bitmap?, forme: Forme): RemoteViews {
            val v = RemoteViews(c.packageName, if (forme == Forme.CARRE) R.layout.widget_carre else R.layout.widget_ligne)
            v.setTextViewText(R.id.widget_titre, etat?.titre?.ifEmpty { null } ?: c.getString(R.string.nom_application))
            v.setTextViewText(R.id.widget_artiste, etat?.artiste ?: c.getString(R.string.widget_vide))
            if (image != null) v.setImageViewBitmap(R.id.widget_pochette, image)
            else v.setImageViewResource(R.id.widget_pochette, R.drawable.ic_note)
            v.setViewVisibility(R.id.widget_textes, if (forme == Forme.MINI) View.GONE else View.VISIBLE)
            val sauts = if (forme == Forme.MINI || forme == Forme.COURT) View.GONE else View.VISIBLE
            v.setViewVisibility(R.id.widget_precedent, sauts)
            v.setViewVisibility(R.id.widget_suivant, sauts)
            val joue = etat?.enLecture == true
            v.setImageViewResource(R.id.widget_lire, if (joue) R.drawable.ic_widget_pause else R.drawable.ic_widget_lire)
            v.setContentDescription(R.id.widget_lire, c.getString(if (joue) R.string.widget_pause else R.string.widget_lire))

            val immuable = PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
            for (t in Touche.entries) v.setOnClickPendingIntent(
                t.bouton,
                PendingIntent.getBroadcast(c, t.ordinal, Intent(t.action).setComponent(composant(c)), immuable)
            )
            val ouvrir = PendingIntent.getActivity(
                c, 0, Intent(c, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), immuable
            )
            v.setOnClickPendingIntent(android.R.id.background, ouvrir)
            v.setOnClickPendingIntent(R.id.widget_pochette, ouvrir)
            return v
        }
    }

    /** Les présentations, et la place qu'il leur faut au moins, en dp. */
    enum class Forme(val large: Float, val haut: Float) {
        /** Pochette et lecture ; puis le titre ; puis les deux autres boutons ; enfin la grande pochette. */
        MINI(60f, 40f), COURT(190f, 40f), LIGNE(280f, 40f), CARRE(160f, 160f);

        companion object {
            fun pour(large: Float, haut: Float): Forme = when {
                large >= CARRE.large && haut >= CARRE.haut -> CARRE
                large >= LIGNE.large -> LIGNE
                large >= COURT.large -> COURT
                else -> MINI
            }
        }
    }
}
