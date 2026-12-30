package com.music36.app.ui.retro.arcade

import android.util.Log
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.music36.app.jeux.arcade.Allure
import com.music36.app.jeux.arcade.EtapeArcade
import com.music36.app.jeux.arcade.Fait
import com.music36.app.jeux.arcade.PartieArcade
import com.music36.app.ui.retro.Pouce
import kotlin.math.cos
import kotlin.math.sin

/** De petits éclats, dans des tableaux fixes : rien ne s'alloue pendant la partie. */
internal class Etincelles {
    val x = FloatArray(MAX)
    val y = FloatArray(MAX)
    private val vx = FloatArray(MAX)
    private val vy = FloatArray(MAX)
    /** De 1 à 0. */
    val vie = FloatArray(MAX)
    val teinte = IntArray(MAX)
    private var suivante = 0
    private val hasard = java.util.Random(5)

    fun eclater(cx: Float, cy: Float, couleur: Int, nombre: Int, force: Float) = repeat(nombre) {
        val i = suivante
        suivante = (suivante + 1) % MAX
        val a = hasard.nextFloat() * 6.283f
        val v = force * (0.3f + 0.7f * hasard.nextFloat())
        x[i] = cx
        y[i] = cy
        vx[i] = cos(a) * v
        vy[i] = sin(a) * v
        vie[i] = 1f
        teinte[i] = couleur
    }

    /** Rend vrai tant qu'il en reste. */
    fun avancer(dt: Float): Boolean {
        var reste = false
        for (i in 0 until MAX) {
            if (vie[i] <= 0f) continue
            vie[i] -= dt * 2.2f
            x[i] += vx[i] * dt
            y[i] += vy[i] * dt
            vx[i] *= 1f - 2.5f * dt
            vy[i] *= 1f - 2.5f * dt
            reste = true
        }
        return reste
    }

    companion object {
        const val MAX = 160
        const val RAQUETTE = 5
        const val ENCRE = 6
    }
}

/** La partie et ce que l'écran en montre. Ce qui s'écrit en toutes lettres ne change qu'au besoin. */
internal class SessionArcade(
    val partie: PartieArcade,
    private val bruit: (Fait, Int) -> Unit,
    /** Une partie s'arrête, gagnée ou perdue : rend vrai si c'est un record. */
    private val retenir: (PartieArcade) -> Boolean
) {
    var etape by mutableStateOf(partie.etape)
        private set
    var score by mutableLongStateOf(0L)
        private set
    var vies by mutableIntStateOf(partie.vies)
        private set
    var combo by mutableIntStateOf(1)
        private set
    var niveau by mutableIntStateOf(partie.niveau)
        private set
    var compte by mutableIntStateOf(0)
        private set
    var choix by mutableIntStateOf(0)
        private set
    /** Le mur a changé : il faut le redessiner. */
    var version by mutableIntStateOf(partie.version)
        private set
    /** Les bonus en cours, en toutes lettres. */
    var actifs by mutableStateOf("")
        private set
    var record by mutableStateOf(false)
        private set
    /** Ce que dit l'écran d'entraînement. */
    var mesure by mutableStateOf("")
        private set
    var echelle by mutableStateOf(1f)
        private set

    val enJeu: Boolean get() = etape == EtapeArcade.JEU || etape == EtapeArcade.DECOMPTE

    val etincelles = Etincelles()
    /** De 1 à 0 après une balle perdue. */
    var alerte = 0f
        private set
    private val allure = Allure()

    /** Le relief prévient ici quand il a sa propre cadence. */
    @Volatile var cadenceRelief = 0f
    /** Appelé après chaque image calculée, pour le relief qui dessine sur son propre fil. */
    var apresImage: (() -> Unit)? = null

    private var degresDeLImage = 0f
    private var cleActifs = -1
    private var prochaineMesure = 0f
    private var reste = 0.5f

    fun tourner(degres: Float) {
        partie.tourner(degres)
        degresDeLImage += degres
        synchroniser()
    }

    fun pointer(pouce: Pouce) {
        partie.pointer(pouce.angle, pouce.x, pouce.rayon, pouce.degres)
        degresDeLImage += pouce.degres
        synchroniser()
    }

    fun centre() { partie.centre(); synchroniser() }

    /** Rend vrai s'il faut quitter le jeu. */
    fun menu(): Boolean = partie.menu().also { synchroniser() }

    fun pause() { partie.pause(); synchroniser() }

    /** Une image. Rend faux quand plus rien ne bouge : l'horloge peut s'arrêter. */
    fun image(dt: Float): Boolean {
        partie.avancer(dt)
        for (e in partie.evenements) {
            bruit(e.fait, partie.combo)
            when (e.fait) {
                Fait.BRISEE -> etincelles.eclater(e.x, e.y, e.teinte, 12, 420f)
                Fait.CHOC -> etincelles.eclater(e.x, e.y, e.teinte, 4, 240f)
                Fait.RAQUETTE -> etincelles.eclater(e.x, e.y, Etincelles.RAQUETTE, 4, 220f)
                Fait.BONUS, Fait.BOUCLIER ->
                    etincelles.eclater(e.x, e.y, Etincelles.ENCRE, 18, 460f)
                Fait.PERDUE -> alerte = 1f
                Fait.NIVEAU -> repeat(5) {
                    etincelles.eclater(e.x, e.y, it, 16, 700f)
                }
                else -> Unit
            }
        }
        partie.evenements.clear()
        alerte = maxOf(0f, alerte - dt * 2f)
        val eclats = etincelles.avancer(dt)
        val avant = etape
        synchroniser()
        if (etape != avant && (etape == EtapeArcade.PERDU || etape == EtapeArcade.NIVEAU_FINI)) {
            record = retenir(partie)
        }
        if (apresImage == null && allure.image(dt)) echelle = allure.echelle
        if (partie.options.entrainement) mesurer(dt)
        degresDeLImage = 0f
        apresImage?.invoke()

        if (etape == EtapeArcade.JEU || etape == EtapeArcade.DECOMPTE || eclats || alerte > 0f) {
            reste = 1f
        } else reste -= dt
        return reste > 0f
    }

    /** Pour régler la molette : ce que le doigt envoie, image par image, à l'écran et au journal. */
    private fun mesurer(dt: Float) {
        if (degresDeLImage != 0f) Log.d(
            "36Music/Molette", "delta=%.2f° image=%.1fms vitesse=%.0f°/s raquette=%.3f".format(
                degresDeLImage, dt * 1_000f, partie.vitesseMolette, partie.raquette
            )
        )
        prochaineMesure -= dt
        if (prochaineMesure > 0f) return
        prochaineMesure = 0.2f
        val relief = apresImage != null
        mesure = "Molette %+.1f°/image · %.0f°/s\n%.0f images/s%s".format(
            degresDeLImage, partie.vitesseMolette,
            if (relief) cadenceRelief else allure.cadence,
            if (relief) " en relief" else " · finesse %.0f %%".format(echelle * 100)
        )
    }

    private fun synchroniser() {
        val p = partie
        etape = p.etape
        score = p.score
        vies = p.vies
        combo = p.combo
        niveau = p.niveau
        choix = p.choix
        version = p.version
        compte = kotlin.math.ceil(p.compte).toInt()
        val large = kotlin.math.ceil(p.large).toInt()
        val lente = kotlin.math.ceil(p.lente).toInt()
        val colle = p.balles.any { it.collee != null }
        val cle = large + lente * 16 + (if (p.aimant) 256 else 0) + (if (p.bouclier) 512 else 0) +
            (if (colle) 1024 else 0)
        if (cle == cleActifs) return
        cleActifs = cle
        actifs = listOfNotNull(
            "Centre : lancer".takeIf { colle },
            "Élargie $large s".takeIf { large > 0 },
            "Ralentie $lente s".takeIf { lente > 0 },
            "Aimant".takeIf { p.aimant },
            "Bouclier".takeIf { p.bouclier }
        ).joinToString(" · ")
    }
}

/** Comment les unités logiques se posent dans la place disponible : entières, centrées. */
internal class Cadre(largeur: Float, hauteur: Float, logique: Float) {
    val echelle = minOf(largeur / com.music36.app.jeux.arcade.LARGEUR, hauteur / logique)
    val gauche = (largeur - com.music36.app.jeux.arcade.LARGEUR * echelle) / 2f
    val haut = (hauteur - logique * echelle) / 2f
}
