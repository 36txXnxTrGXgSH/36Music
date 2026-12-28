package com.music36.app.ui.retro.arcade

import android.app.Activity
import android.app.ActivityManager
import android.content.Context
import android.content.ContextWrapper
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp
import com.music36.app.jeux.Record
import com.music36.app.jeux.arcade.EtapeArcade
import com.music36.app.jeux.arcade.ModeArcade
import com.music36.app.jeux.arcade.PartieArcade
import com.music36.app.ui.retro.EcranAllume
import java.util.Locale
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/** Le relief demande OpenGL ES 3 et un appareil qui n'est pas déjà à l'étroit. */
internal fun reliefPossible(contexte: Context): Boolean {
    val systeme = contexte.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
    return systeme.deviceConfigurationInfo.reqGlEsVersion >= 0x30000 && !systeme.isLowRamDevice
}

@Composable
internal fun EcranArcadeRetro(
    session: SessionArcade,
    palette: PaletteArcade,
    relief: Boolean,
    record: Record?,
    /** Le téléphone n'y arrive pas : on revient au dessin à plat. */
    surReliefImpossible: () -> Unit
) {
    val contexte = LocalContext.current
    val mode = session.partie.mode
    val enMouvement = session.etape == EtapeArcade.JEU || session.etape == EtapeArcade.DECOMPTE
    EcranAllume(enMouvement)
    CadenceMaximale(enMouvement)

    val image by produceState<ImageBitmap?>(null, mode) {
        value = if (mode != ModeArcade.BIBLIOTHEQUE) null
        else withContext(Dispatchers.IO) { FondBibliotheque.charger(contexte).asImageBitmap() }
    }

    // L'horloge suit l'écran, à 60 comme à 120 images par seconde, et s'arrête quand rien ne bouge.
    val battement = remember { mutableLongStateOf(0L) }
    LaunchedEffect(session, session.etape) {
        var avant = 0L
        var continuer = true
        while (continuer) withFrameNanos { t ->
            if (avant != 0L) continuer = session.image((t - avant) / 1e9f)
            avant = t
            battement.longValue = t
        }
    }

    Column(Modifier.fillMaxSize().background(palette.fond).testTag("arcade")) {
        Bandeau(session, palette)
        Box(Modifier.fillMaxSize().clipToBounds(), contentAlignment = Alignment.Center) {
            if (relief) {
                VueRelief(session, palette, image, surReliefImpossible, Modifier.fillMaxSize())
            } else {
                val signes = remember { signesDesBonus().asImageBitmap() }
                Box(Modifier.fillMaxSize().finesse(session.echelle)) {
                    Canvas(
                        Modifier.fillMaxSize()
                            .graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }
                    ) {
                        session.version
                        dessinerLeDecor(session.partie, palette, image)
                    }
                    Canvas(Modifier.fillMaxSize()) {
                        battement.longValue
                        dessinerLeJeu(session, palette, signes)
                    }
                }
            }
            if (session.actifs.isNotEmpty()) Text(
                session.actifs, color = palette.encre,
                style = MaterialTheme.typography.labelMedium,
                modifier = Modifier.align(Alignment.TopCenter).padding(top = 2.dp)
                    .background(palette.fond.copy(alpha = 0.7f), RoundedCornerShape(6.dp))
                    .padding(horizontal = 8.dp, vertical = 2.dp)
            )
            if (session.partie.options.entrainement && session.mesure.isNotEmpty()) Text(
                session.mesure, color = palette.encre.copy(alpha = 0.8f),
                style = MaterialTheme.typography.labelSmall,
                modifier = Modifier.align(Alignment.BottomStart).padding(6.dp).testTag("mesure")
            )
            Annonces(session, palette, record)
        }
    }
}

/** Score, combo, niveau et vies : une seule ligne, pour laisser la place au jeu. */
@Composable
private fun Bandeau(session: SessionArcade, c: PaletteArcade) {
    Row(
        Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 5.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            nombre(session.score), color = c.encre, fontWeight = FontWeight.Bold,
            style = MaterialTheme.typography.titleMedium, maxLines = 1,
            modifier = Modifier.weight(1f).testTag("score_arcade")
        )
        Text(
            if (session.combo > 1) "×${session.combo}" else "",
            color = c.teintes[2], fontWeight = FontWeight.Black,
            style = MaterialTheme.typography.titleMedium
        )
        Row(
            Modifier.weight(1f), horizontalArrangement = Arrangement.End,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                "Niv. ${session.niveau}  ", color = c.encre.copy(alpha = 0.75f), maxLines = 1,
                style = MaterialTheme.typography.labelLarge
            )
            Text(
                if (session.partie.options.entrainement) "∞"
                else "●".repeat(session.vies) + "○".repeat(PartieArcade.VIES - session.vies),
                color = c.raquette, style = MaterialTheme.typography.labelLarge, maxLines = 1,
                modifier = Modifier.testTag("vies")
            )
        }
    }
}

@Composable
private fun Annonces(session: SessionArcade, c: PaletteArcade, record: Record?) {
    val partie = session.partie
    when (session.etape) {
        EtapeArcade.JEU -> Unit

        EtapeArcade.DECOMPTE -> if (session.compte > 0) Text(
            "${session.compte}", color = c.encre.copy(alpha = 0.9f), fontWeight = FontWeight.Black,
            style = MaterialTheme.typography.displayLarge, modifier = Modifier.testTag("decompte")
        )

        EtapeArcade.TITRE -> Encart(c) {
            Text(
                partie.mode.libelle, color = c.raquette, fontWeight = FontWeight.Black,
                style = MaterialTheme.typography.headlineMedium
            )
            Ligne(
                record?.let { "Meilleur score ${nombre(it.score)} · niveau ${it.etoiles}" }
                    ?: "Pas encore de score", c
            )
            reglagesDits(partie)?.let { Ligne(it, c) }
            Text(
                "Tourner pour commencer", color = c.encre, fontWeight = FontWeight.Bold,
                style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 8.dp)
            )
        }

        EtapeArcade.PAUSE -> Encart(c) {
            Text("Pause", color = c.raquette, fontWeight = FontWeight.Black,
                style = MaterialTheme.typography.headlineSmall)
            Ligne("Centre : reprendre · MENU : quitter", c)
            Ligne("⏮ ⏯ ⏭ commandent la musique", c)
        }

        EtapeArcade.NIVEAU_FINI -> Encart(c) {
            Text("Niveau ${session.niveau} terminé", color = c.raquette,
                fontWeight = FontWeight.Black, style = MaterialTheme.typography.headlineSmall)
            Ligne("${nombre(session.score)} points, dont ${nombre(partie.bonusDeNiveau.toLong())} de bonus", c)
            if (session.record) Ligne("Nouveau record", c, c.teintes[2])
            Choix(session.choix, "Niveau suivant", "Rejouer ce niveau", c)
        }

        EtapeArcade.PERDU -> Encart(c) {
            Text("Partie terminée", color = c.raquette, fontWeight = FontWeight.Black,
                style = MaterialTheme.typography.headlineSmall)
            Text("${nombre(session.score)} points", color = c.encre, fontWeight = FontWeight.Bold,
                style = MaterialTheme.typography.titleLarge)
            if (session.record) Ligne("Nouveau record", c, c.teintes[2])
            Ligne("Niveau ${session.niveau} · meilleur combo ×${partie.meilleurCombo}", c)
            Choix(session.choix, "Recommencer", "Repartir du niveau ${session.niveau}", c)
        }
    }
}

/** Ce qui change la partie se lit avant de la commencer. */
private fun reglagesDits(p: PartieArcade): String? = listOfNotNull(
    "Entraînement : aucune vie perdue".takeIf { p.options.entrainement },
    "Pilotage assisté".takeIf { p.options.assiste },
    "Sans bonus".takeIf { !p.options.bonus }
).joinToString(" · ").ifBlank { null }

@Composable
private fun Encart(c: PaletteArcade, contenu: @Composable () -> Unit) {
    Column(
        Modifier.padding(12.dp)
            .background(c.fond.copy(alpha = 0.86f), RoundedCornerShape(12.dp))
            .padding(horizontal = 18.dp, vertical = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(3.dp)
    ) { contenu() }
}

@Composable
private fun Ligne(texte: String, c: PaletteArcade, couleur: Color = c.encre.copy(alpha = 0.8f)) =
    Text(texte, color = couleur, style = MaterialTheme.typography.bodySmall, textAlign = TextAlign.Center)

/** Deux issues, à la molette ; le centre valide. */
@Composable
private fun Choix(choisi: Int, premier: String, second: String, c: PaletteArcade) {
    Column(Modifier.padding(top = 6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        listOf(premier, second).forEachIndexed { i, texte ->
            val vif = i == choisi
            Text(
                texte, color = if (vif) c.fond else c.encre, maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                fontWeight = if (vif) FontWeight.Bold else FontWeight.Normal,
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier
                    .background(if (vif) c.raquette else Color.Transparent, RoundedCornerShape(6.dp))
                    .padding(horizontal = 14.dp, vertical = 4.dp)
            )
        }
    }
}

private fun nombre(n: Long) = "%,d".format(Locale.FRANCE, n)

/**
 * Dessine à [part] de la résolution, puis agrandit.
 *
 * ⚠️ `Offscreen` est ce qui fait le gain : sans lui, l'agrandissement serait appliqué au tracé, et
 * tout serait dessiné en pleine résolution.
 */
private fun Modifier.finesse(part: Float): Modifier = if (part >= 1f) this else layout { mesurable, c ->
    val l = (c.maxWidth * part).toInt().coerceAtLeast(1)
    val h = (c.maxHeight * part).toInt().coerceAtLeast(1)
    val place = mesurable.measure(Constraints.fixed(l, h))
    layout(c.maxWidth, c.maxHeight) {
        place.placeWithLayer(0, 0) {
            scaleX = c.maxWidth / l.toFloat()
            scaleY = c.maxHeight / h.toFloat()
            transformOrigin = TransformOrigin(0f, 0f)
            compositingStrategy = CompositingStrategy.Offscreen
        }
    }
}

/** Demande à l'écran sa cadence la plus haute, le temps de jouer seulement. */
@Composable
private fun CadenceMaximale(actif: Boolean) {
    val contexte = LocalContext.current
    DisposableEffect(actif) {
        val fenetre = contexte.activite()?.window
        if (!actif || fenetre == null) return@DisposableEffect onDispose { }
        @Suppress("DEPRECATION")
        val haute = fenetre.windowManager.defaultDisplay.supportedModes.maxOfOrNull { it.refreshRate } ?: 0f
        fenetre.attributes = fenetre.attributes.apply { preferredRefreshRate = haute }
        onDispose { fenetre.attributes = fenetre.attributes.apply { preferredRefreshRate = 0f } }
    }
}

private tailrec fun Context.activite(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.activite()
    else -> null
}
