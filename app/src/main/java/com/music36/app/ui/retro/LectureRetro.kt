package com.music36.app.ui.retro

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.PlaylistAdd
import androidx.compose.material.icons.automirrored.rounded.VolumeUp
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FavoriteBorder
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.Lyrics
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.Speed
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material.icons.rounded.StarBorder
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.media3.common.util.UnstableApi
import com.music36.app.data.formaterDuree
import com.music36.app.lecture.SortieAudio
import com.music36.app.ui.rememberPortee
import com.music36.app.ui.LocalActions
import com.music36.app.ui.LocalEtatLecture
import com.music36.app.ui.Pochette
import kotlinx.coroutines.launch
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.layout.onSizeChanged
import com.music36.app.analyse.CarteMorceau
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.material.icons.rounded.PlaylistRemove
import androidx.compose.material.icons.automirrored.rounded.PlaylistAddCheck
import com.music36.app.data.messageAppartenance
import com.music36.app.data.pluriel
import com.music36.app.data.texteDeTonalite
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.alpha
import androidx.compose.foundation.background
import androidx.compose.ui.graphics.Color
import com.music36.app.data.COULEURS_FOND
import com.music36.app.data.EtatReglages
import com.music36.app.data.FondLecteur
import com.music36.app.data.Piste
import com.music36.app.data.VUE_POCHETTE
import com.music36.app.lecture.InfoSortie
import com.music36.app.lecture.InfoSortieMaterielle
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.staticCompositionLocalOf
import kotlinx.coroutines.delay
import com.music36.app.ui.LocalReglages
import androidx.compose.foundation.Canvas
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.translate
import com.music36.app.data.StyleBarre
import com.music36.app.lecture.platine.CoupeScratch

/**
 * L'écran de lecture de la vue molette, et les quatre boutons posés autour de la roue.
 *
 * Seul cet écran répond au doigt : les boutons commandent des réglages, jamais la navigation —
 * sinon la molette ne serait qu'un décor.
 */
/**
 * Ce que commande la rotation sur l'écran de lecture.
 *
 * Le volume est le comportement des baladeurs d'origine ; les deux autres s'activent par les boutons
 * posés autour de la molette, et rendent la roue utile là où l'appareil demandait un appui long.
 */
enum class ModeMolette(val libelle: String) {
    VOLUME("Volume"),
    POSITION("Avance / recul"),
    VITESSE("Vitesse"),
    TONALITE("Tonalité"),
    /** La molette tient le disque de la vue Vinyle, tour pour tour. */
    SCRATCH("Scratch")
}
/** Cinq secondes par cran : assez pour parcourir un morceau, assez fin pour viser un refrain. */
internal const val PAS_POSITION = 5_000L
/** La hauteur que les textes réclament autour de la pochette, sur l'écran de lecture. */
internal val RESERVE_TEXTES = 178.dp
/** Un des quatre boutons posés dans les coins, autour de la molette. */
@Composable
internal fun BoutonCoin(
    icone: ImageVector,
    description: String,
    actif: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) = PastilleCoin(actif, modifier, onClick) {
    Icon(icone, contentDescription = description, modifier = Modifier.size(22.dp))
}

/**
 * La même pastille, mais portant un mot plutôt qu'une icône.
 *
 * « ABC » ne se dessine pas : aucune icône ne dit « sauter de lettre en lettre » aussi clairement
 * que les trois lettres elles-mêmes.
 */
@Composable
internal fun BoutonCoinTexte(
    libelle: String,
    description: String,
    actif: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) = PastilleCoin(actif, modifier, onClick) {
    Text(
        libelle,
        style = MaterialTheme.typography.labelMedium,
        fontWeight = FontWeight.Bold,
        modifier = Modifier.semantics { contentDescription = description }
    )
}

@Composable
private fun PastilleCoin(
    actif: Boolean,
    modifier: Modifier,
    onClick: () -> Unit,
    contenu: @Composable () -> Unit
) {
    Surface(
        modifier = modifier
            .size(46.dp)
            .clip(CircleShape)
            .clickable(onClick = onClick),
        shape = CircleShape,
        color = if (actif) MaterialTheme.colorScheme.primary
        else MaterialTheme.colorScheme.surfaceContainerHigh,
        contentColor = if (actif) MaterialTheme.colorScheme.onPrimary
        else MaterialTheme.colorScheme.onSurfaceVariant,
        border = BorderStroke(
            1.dp,
            when {
                actif -> MaterialTheme.colorScheme.primary
                LocalReglages.current.lisereLecteur -> MaterialTheme.colorScheme.outlineVariant
                else -> Color.Transparent
            }
        )
    ) {
        Box(contentAlignment = Alignment.Center) { contenu() }
    }
}
/** L'écran de lecture de la vue Rétro : pochette, informations, et la jauge du mode en cours. */
@UnstableApi
@Composable
internal fun EcranLectureRetro(
    volume: Int?,
    volumeMax: Int,
    mode: ModeMolette,
    onInfos: () -> Unit,
    /** Ouvre le choix des playlists — dans le thème de la molette, pas dans une boîte Material. */
    onAjouterAPlaylist: () -> Unit = {},
    /** Ouvre la liste des playlists qui contiennent ce titre, et permet de l'en retirer. */
    onAppartenance: () -> Unit = {},
    onParoles: () -> Unit = {}
) {
    val actions = LocalActions.current
    val etat = LocalEtatLecture.current
    val portee = rememberPortee()
    val favoris by actions.depot.favoris.collectAsStateWithLifecycle()
    val sortieDecodee by SortieAudio.info.collectAsStateWithLifecycle()
    val materiel by SortieAudio.materiel.collectAsStateWithLifecycle()
    val piste = etat.piste

    if (piste == null) {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Text("Aucune lecture", color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        return
    }

    // ⚠️ La position **annoncée**, décalage compris : c'est elle qui suit le doigt, alors que
    // celle du lecteur n'avancera qu'une fois le geste terminé.
    val position = (etat.position + etat.decalageEnAttente)
        .coerceIn(0L, etat.duree.coerceAtLeast(0L))
    val cible = if (etat.duree > 0) (position.toFloat() / etat.duree).coerceIn(0f, 1f) else 0f
    // ⚠️ Pas d'animation pendant qu'on cherche à la molette : chaque cran relancerait une
    // animation par-dessus la précédente, et la barre traînerait derrière le geste au lieu de
    // le suivre. En lecture normale, en revanche, l'animation lisse l'avancée seconde après seconde.
    val anime by animateFloatAsState(targetValue = cible, label = "avancement")
    val avancement = if (mode == ModeMolette.POSITION) cible else anime
    val favori = piste.uri in favoris
    val reglages = LocalReglages.current
    val playlists by actions.depot.playlists.collectAsStateWithLifecycle()
    val siennes = playlists
        .filter { garnie ->
            !garnie.playlist.intelligente && garnie.pistes.any { it.uri == piste.uri }
        }
        .map { it.playlist.nom }

    val notes by actions.depot.notes.collectAsStateWithLifecycle()
    val paroles by actions.lecteur.paroles.collectAsStateWithLifecycle()
    val boucle by actions.lecteur.boucle.collectAsStateWithLifecycle()

    // Le morceau n'est écouté en entier que si la barre doit en montrer la forme.
    val onde = reglages.styleBarre == StyleBarre.FORME_ONDE.ordinal
    val carte by produceState<CarteMorceau?>(null, piste.uri, onde) {
        value = null
        if (onde) value = actions.app.cartes.obtenir(piste)
    }

    Column(Modifier.fillMaxSize()) {
        BarreTitreRetro("Lecture en cours", etat.enLecture) {
            // Présente seulement quand il y a quelque chose à lire : une icône qui mène à un
            // écran vide apprend à ne plus la regarder.
            if (paroles != null) {
                IconButton(
                    onClick = onParoles,
                    modifier = Modifier.size(34.dp).testTag("paroles_bouton_retro")
                ) {
                    Icon(
                        Icons.Rounded.Lyrics,
                        contentDescription = "Afficher les paroles",
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(19.dp)
                    )
                }
            }
            // Favori et ajout à une playlist : les deux gestes qu'on ne veut pas aller chercher
            // dans un menu pendant qu'un morceau passe.
            IconButton(
                onClick = { portee.launch { actions.depot.basculerFavori(piste.uri) } },
                modifier = Modifier.size(34.dp).testTag("favori_retro")
            ) {
                Icon(
                    if (favori) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
                    contentDescription = if (favori) "Retirer des favoris"
                    else "Ajouter aux favoris",
                    tint = if (favori) MaterialTheme.colorScheme.primary
                    else MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(19.dp)
                )
            }
            IconButton(
                onClick = onAjouterAPlaylist,
                modifier = Modifier.size(34.dp).testTag("playlist_retro")
            ) {
                Icon(
                    Icons.AutoMirrored.Rounded.PlaylistAdd,
                    contentDescription = "Ajouter à une playlist",
                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(19.dp)
                )
            }
            // Appartenance aux playlists : l'icône signale d'un coup d'œil les titres qu'on a
            // oublié de ranger, et répond dans les deux cas quand on la touche.
            IconButton(
                // ⚠️ Un seul bouton pour dire **et** défaire : il annonce l'appartenance et ouvre
                // l'écran d'où l'on retire le titre de ses playlists. Deux icônes de plus dans
                // une barre qui en porte déjà quatre n'aideraient personne.
                onClick = onAppartenance,
                modifier = Modifier.size(34.dp).testTag("appartenance_retro")
            ) {
                Icon(
                    if (siennes.isEmpty()) Icons.Rounded.PlaylistRemove
                    else Icons.AutoMirrored.Rounded.PlaylistAddCheck,
                    contentDescription = if (siennes.isEmpty())
                        "N'appartient à aucune playlist"
                    else "Appartient à ${siennes.size} playlist${pluriel(siennes.size)}",
                    tint = if (siennes.isEmpty()) MaterialTheme.colorScheme.tertiary
                    else MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(19.dp)
                )
            }
            IconButton(
                onClick = onInfos,
                modifier = Modifier.size(34.dp).testTag("infos_retro")
            ) {
                Icon(
                    Icons.Rounded.Info,
                    contentDescription = "Informations et actions du morceau",
                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(19.dp)
                )
            }
        }

        // ⚠️ Le fond occupe **tout** ce qui reste sous la barre de boutons.
        //
        // Il se posait auparavant dans le seul carré de la pochette, et il restait entre
        // la barre et lui une bande vide de la couleur du thème que rien ne justifiait. Il
        // remplit maintenant le cadre entier ; les textes se posent dessus, protégés par le
        // voile que pose `FondDePochette`.
        val relief = LocalReliefPossible.current
        val animation = reglages.animationEnVue(relief)
        val disqueAffiche by actions.app.platine.affiche.collectAsStateWithLifecycle()
        val hasard = remember { Hasard() }
        // Ce que les doigts viennent de demander, et combien de fois : le même geste se redit.
        var demande by remember { mutableStateOf<Pair<Toucher, Int>?>(null) }
        fun changer(t: Toucher) = actions.depot.modifierReglages { it.apres(t, relief, paroles != null, hasard) }
        fun toucher(t: Toucher) {
            changer(t)
            demande = t to (demande?.second ?: 0) + 1
        }
        if (reglages.animationsAuHasard && animation != null) DefilementAuHasard(
            piste, etat.enLecture, "${animation.ordinal} ${reglages.visuel}"
        ) { changer(Toucher.ANIMATION) }
        Box(
            Modifier.fillMaxWidth().weight(1f).testTag("vue_lecteur")
                .plusieursDoigts(occupe = { actions.app.platine.enMain.value }, agir = ::toucher)
                .semantics {
                    // Un lecteur d'écran garde les gestes à plusieurs doigts pour lui.
                    customActions = listOf(
                        CustomAccessibilityAction("Dossier d'animations suivant") { toucher(Toucher.DOSSIER); true },
                        CustomAccessibilityAction("Mode aléatoire") { toucher(Toucher.HASARD); true }
                    )
                }
                .clickable(
                    interactionSource = remember { MutableInteractionSource() }, indication = null,
                    onClickLabel = "Changer d'animation"
                ) { toucher(Toucher.ANIMATION) }
        ) {
            FondDePochette(piste.pochette, reglages, animation != null)

            Column(Modifier.fillMaxSize()) {
                when {
                    animation != null -> VueAvecTitre(piste, Modifier.weight(1f)) {
                        val seule = reglages.animationSeule
                        // Le relief n'est pas passé : on revient à une animation à plat, une fois.
                        val impossible = {
                            actions.depot.modifierReglages { it.avecAnimation(AnimationRetro.SPECTRE) }
                            actions.message("Ce téléphone n'arrive pas à dessiner cette animation")
                        }
                        if (animation == AnimationRetro.VISUEL) VueVisuels(
                            reglages.demandeVisuelle, etat, paroles, Modifier.fillMaxWidth().weight(1f),
                            impossible
                        ) else VueAnimation(
                            animation, etat, avecPochette = !seule, fond = fondUni(reglages),
                            modifier = Modifier.fillMaxWidth().weight(1f), surReliefImpossible = impossible
                        )
                        if (!seule) AlbumEtQualite(piste, sortieDecodee, materiel)
                    }

                    reglages.parolesEnVue -> VueAvecTitre(piste, Modifier.weight(1f)) {
                        LignesDeParoles(
                            paroles, null, actions.lecteur::positionExacte,
                            Modifier.fillMaxWidth().weight(1f)
                        )
                    }

                    else -> VuePochette(
                        piste, notes[piste.uri] ?: 0, sortieDecodee, materiel,
                        Modifier.weight(1f)
                    ) { note -> portee.launch { actions.depot.noter(piste.uri, note) } }
                }

                // ⚠️ **Une seule barre, quelle que soit l'information.** Volume, vitesse
                // et position se dessinaient avec trois largeurs, trois hauteurs et trois
                // placements différents : la barre sautait d'un endroit à l'autre selon le
                // mode, ce qui donnait l'impression que l'écran changeait de mise en page à
                // chaque geste.
                Column(Modifier.padding(horizontal = 10.dp, vertical = 8.dp)) {
                    when {
                        volume != null && mode == ModeMolette.VOLUME -> BarreRetro(
                            progression = if (volumeMax > 0) volume.toFloat() / volumeMax else 0f,
                            gauche = "Volume",
                            centre = null,
                            droite = "$volume / $volumeMax",
                            icone = Icons.AutoMirrored.Rounded.VolumeUp,
                            description = "Volume"
                        )

                        mode == ModeMolette.VITESSE -> BarreRetro(
                            progression = ((etat.vitesse - 0.5f) / 2f).coerceIn(0f, 1f),
                            gauche = "Vitesse",
                            centre = null,
                            droite = "%.2f×".format(etat.vitesse),
                            icone = Icons.Rounded.Speed,
                            description = "Vitesse"
                        )

                        mode == ModeMolette.TONALITE -> BarreRetro(
                            progression = ((reglages.tonalite + 12f) / 24f).coerceIn(0f, 1f),
                            gauche = "Tonalité",
                            centre = null,
                            droite = texteDeTonalite(reglages.tonalite),
                            icone = Icons.Rounded.MusicNote,
                            description = "Tonalité"
                        )

                        else -> BarreRetro(
                            carte = carte,
                            progression = avancement,
                            reperes = boucle?.takeIf { it.uri == piste.uri && etat.duree > 0 }
                                ?.let { listOfNotNull(it.debut, it.fin) }
                                ?.map { (it.toFloat() / etat.duree).coerceIn(0f, 1f) }
                                .orEmpty(),
                            gauche = formaterDuree(position),
                            centre = if (mode == ModeMolette.POSITION) "± 5 s par cran"
                            else if (mode == ModeMolette.SCRATCH) "Scratch · ${CoupeScratch.de(reglages.coupeScratch).nom}"
                            else if (boucle?.complete == true) "passage répété"
                            else "${etat.index + 1} / ${etat.file.size}",
                            droite = "-" + formaterDuree((etat.duree - position).coerceAtLeast(0)),
                            accentuerCentre = mode == ModeMolette.POSITION || mode == ModeMolette.SCRATCH
                        )
                    }
                }
            }
            EtiquetteDeVue(reglages.annonce(demande?.first, relief, disqueAffiche), demande?.second ?: 0,
                Modifier.align(Alignment.Center))
        }
    }
}

/** Vrai si ce téléphone sait dessiner les animations en volume. */
internal val LocalReliefPossible = staticCompositionLocalOf { false }

/** Ce que les doigts viennent de changer, en toutes lettres. */
private fun EtatReglages.annonce(t: Toucher?, relief: Boolean, disque: Boolean): String {
    val nom = if (vueLecteur == VUE_POCHETTE) "Pochette" else nomDeLaVue(relief)
    val dossier = dossierEnVue(relief)?.nom
    return when {
        t == Toucher.HASARD && animationsAuHasard -> "Au hasard dans « $dossier »"
        t == Toucher.HASARD -> "On garde : $nom"
        t == Toucher.DOSSIER && dossier != null -> "$dossier\n$nom"
        else -> nom
    } + if (disque) " · scratchez-le du doigt" else ""
}

/** [nom], le temps de le lire, à chaque nouveau [toucher]. Le mode aléatoire, lui, change sans rien dire. */
@Composable
private fun EtiquetteDeVue(nom: String, toucher: Int, modifier: Modifier) {
    var visible by remember { mutableStateOf(false) }
    LaunchedEffect(toucher) {
        if (toucher == 0) return@LaunchedEffect
        visible = true
        // Un disque met un instant à se poser : laisser le temps de lire ce qu'on en fait.
        delay(1_900)
        visible = false
    }
    AnimatedVisibility(visible, modifier, enter = fadeIn(), exit = fadeOut()) {
        Surface(
            shape = RoundedCornerShape(14.dp),
            color = MaterialTheme.colorScheme.inverseSurface.copy(alpha = 0.9f),
            contentColor = MaterialTheme.colorScheme.inverseOnSurface
        ) {
            Text(
                nom, style = MaterialTheme.typography.labelLarge, textAlign = TextAlign.Center,
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 5.dp).testTag("etiquette_vue")
            )
        }
    }
}

@Composable
private fun TitreEtArtiste(piste: Piste) {
    Text(
        piste.titre,
        style = MaterialTheme.typography.titleMedium,
        fontWeight = FontWeight.SemiBold,
        color = MaterialTheme.colorScheme.onSurface,
        textAlign = TextAlign.Center,
        maxLines = 2,
        overflow = TextOverflow.Ellipsis
    )
    Text(
        piste.artisteAffiche,
        style = MaterialTheme.typography.bodyMedium,
        color = MaterialTheme.colorScheme.primary,
        textAlign = TextAlign.Center,
        maxLines = 1,
        overflow = TextOverflow.Ellipsis
    )
}

/** Le titre en tête, et toute la place pour ce qui suit : une animation, ou les paroles. */
@Composable
private fun VueAvecTitre(piste: Piste, modifier: Modifier, contenu: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier.fillMaxWidth().padding(horizontal = 10.dp, vertical = 6.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        TitreEtArtiste(piste)
        Spacer(Modifier.height(6.dp))
        contenu()
    }
}

/**
 * La vue de toujours : étoiles, pochette, album et qualité.
 *
 * ⚠️ Disposition en **colonne**, avec une pochette de taille calculée. Côte à côte, la pochette en
 * `aspectRatio(1f)` réclamait sur un écran haut toute la largeur, et le texte tombait à zéro pixel.
 * Ici la place de chacun est décidée d'avance, à partir des contraintes réelles.
 */
@Composable
private fun VuePochette(
    piste: Piste, note: Int, sortieDecodee: InfoSortie?, materiel: InfoSortieMaterielle?,
    modifier: Modifier, onNoter: (Int) -> Unit
) {
    BoxWithConstraints(modifier.fillMaxWidth().padding(horizontal = 10.dp, vertical = 6.dp)) {
        // On donne à la pochette **toute** la place que les textes ne réclament pas : sur un écran
        // haut, une fraction de la hauteur laissait deux grandes bandes vides.
        val cote = minOf(maxWidth, maxHeight - RESERVE_TEXTES).coerceAtLeast(96.dp)
        Column(
            Modifier.fillMaxSize(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            TitreEtArtiste(piste)
            EtoilesRetro(note, onNoter)
            Spacer(Modifier.height(4.dp))
            Pochette(piste.pochette, Modifier.size(cote), coins = 6.dp)
            Spacer(Modifier.height(8.dp))
            AlbumEtQualite(piste, sortieDecodee, materiel)
        }
    }
}

@Composable
private fun AlbumEtQualite(piste: Piste, sortieDecodee: InfoSortie?, materiel: InfoSortieMaterielle?) {
    Text(
        listOfNotNull(
            piste.album.takeIf { it.isNotBlank() },
            if (piste.annee > 0) piste.annee.toString() else null
        ).joinToString(" · ").ifBlank { "Album inconnu" },
        style = MaterialTheme.typography.bodySmall,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        textAlign = TextAlign.Center,
        maxLines = 1,
        overflow = TextOverflow.Ellipsis
    )

    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier.padding(top = 3.dp)
    ) {
        if (piste.hauteResolution) {
            Surface(
                color = MaterialTheme.colorScheme.primaryContainer,
                contentColor = MaterialTheme.colorScheme.onPrimaryContainer,
                shape = RoundedCornerShape(3.dp)
            ) {
                Text(
                    "Hi-Res",
                    style = MaterialTheme.typography.labelSmall,
                    modifier = Modifier.padding(horizontal = 4.dp)
                )
            }
            Spacer(Modifier.width(5.dp))
        }
        // La qualité décodée l'emporte sur les étiquettes du
        // fichier : c'est ce qui sort vraiment du décodeur.
        Text(
            sortieDecodee?.resume()?.takeIf { it.isNotBlank() }
                ?: piste.qualite().ifBlank { "Qualité inconnue" },
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurface,
            textAlign = TextAlign.Center,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }

    materiel?.let {
        Text(
            it.resume(),
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

/**
 * Les cinq étoiles, au doigt. Toucher celle qui est déjà la note la retire.
 *
 * À la molette, on note depuis le menu du morceau : centre maintenu, puis « Noter ».
 */
@Composable
private fun EtoilesRetro(note: Int, onNoter: (Int) -> Unit) {
    Row(Modifier.testTag("note_retro")) {
        (1..5).forEach { n ->
            Box(
                Modifier
                    .size(width = 34.dp, height = 28.dp)
                    .clip(RoundedCornerShape(6.dp))
                    .clickable { onNoter(if (n == note) 0 else n) },
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    if (n <= note) Icons.Rounded.Star else Icons.Rounded.StarBorder,
                    contentDescription = "$n étoile${pluriel(n)}",
                    tint = if (n <= note) MaterialTheme.colorScheme.primary
                    else MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.55f),
                    modifier = Modifier.size(18.dp)
                )
            }
        }
    }
}

/**
 * La barre du lecteur : toujours la même, où qu'aille l'information.
 *
 * Pleine largeur, même hauteur, mêmes coins — et trois emplacements de texte **sous** elle, jamais
 * à côté. C'est ce qui fait qu'elle ne bouge pas d'un pixel quand on passe du volume à la
 * position, et le mode se lit alors au texte plutôt qu'à la géométrie.
 */
@Composable
internal fun BarreRetro(
    progression: Float,
    gauche: String,
    centre: String?,
    droite: String,
    icone: ImageVector? = null,
    description: String? = null,
    accentuerCentre: Boolean = false,
    /** Les bornes du passage répété, en fraction de la durée. */
    reperes: List<Float> = emptyList(),
    /** Le morceau, quand on l'a déjà écouté : la barre en montre alors la vraie forme. */
    carte: CarteMorceau? = null
) {
    val reglages = LocalReglages.current
    val style = StyleBarre.entries.getOrElse(reglages.styleBarre) { StyleBarre.CLASSIQUE }
    val avance = MaterialTheme.colorScheme.primary
    val reste = MaterialTheme.colorScheme.surfaceContainerHighest
    val borne = MaterialTheme.colorScheme.tertiary

    // La vague n'avance que si elle est demandée, et pendant la lecture seulement.
    // ⚠️ Sa phase se lit **dans le dessin** : lue plus haut, elle faisait recomposer toute la barre à chaque
    // image, jusqu'à 120 fois par seconde, et occupait un cœur même en pause.
    val phase = remember { floatArrayOf(0f) }
    val vague = remember { Vague() }
    val image = if (style == StyleBarre.ONDULE) {
        val enLecture = LocalEtatLecture.current.enLecture
        horlogeDImages(enLecture, imagesParSeconde = 30) { dt ->
            phase[0] = (phase[0] + dt / 1.4f * TOUR_DE_VAGUE) % TOUR_DE_VAGUE
            enLecture
        }
    } else null

    // Calculé une fois par morceau et par largeur, jamais pendant le dessin.
    var nombre by remember { mutableIntStateOf(0) }
    val batons = remember(carte, nombre) { carte?.batons(nombre) }

    Canvas(
        Modifier
            .fillMaxWidth()
            .height(HAUTEUR_BARRE)
            .onSizeChanged { nombre = (it.width / PAS_BATON).toInt() }
    ) {
        if (style == StyleBarre.FORME_ONDE && batons != null && batons.isNotEmpty()) {
            dessinerOnde(batons, progression.coerceIn(0f, 1f), avance, reste)
        } else {
            image?.longValue
            dessinerBarre(style, progression.coerceIn(0f, 1f), avance, reste, phase[0], vague)
        }
        reperes.forEach { part ->
            val x = (size.width * part).coerceIn(2f, size.width - 2f)
            drawLine(borne, Offset(x, 0f), Offset(x, size.height), strokeWidth = 5f)
        }
    }
    Spacer(Modifier.height(5.dp))
    Row(
        Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            // L'icône descend **sous** la barre au lieu de la rogner sur le côté : la barre garde
            // ainsi toute la largeur, dans tous les modes.
            if (icone != null) {
                Icon(
                    icone,
                    contentDescription = description,
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(14.dp)
                )
                Spacer(Modifier.width(5.dp))
            }
            Text(
                gauche,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        Text(
            centre.orEmpty(),
            style = MaterialTheme.typography.labelSmall,
            color = if (accentuerCentre) MaterialTheme.colorScheme.primary
            else MaterialTheme.colorScheme.onSurfaceVariant
        )
        Text(
            droite,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

/** La vague entière, un tour de plus que la barre. Refaite seulement si la barre change de taille. */
private class Vague {
    private val trace = Path()
    private var taille = Size.Zero

    fun pour(largeur: Float, milieu: Float, amplitude: Float): Path {
        val voulue = Size(largeur, milieu)
        if (taille == voulue) return trace
        taille = voulue
        trace.reset()
        trace.moveTo(0f, milieu)
        var x = 0f
        while (x <= largeur + TOUR_DE_VAGUE * PENTE_VAGUE) {
            trace.lineTo(x, milieu + amplitude * kotlin.math.sin(x / PENTE_VAGUE))
            x += 2f
        }
        return trace
    }
}

private const val PENTE_VAGUE = 11f
private const val TOUR_DE_VAGUE = (2 * Math.PI).toFloat()

/** Un bâton tous les sept pixels, comme le dessin d'attente. */
private const val PAS_BATON = 7f

/** La vraie forme d'onde : un passage calme y est bas, un refrain haut. */
private fun DrawScope.dessinerOnde(
    batons: FloatArray, progression: Float, avance: Color, reste: Color
) {
    val milieu = size.height / 2f
    val curseur = size.width * progression
    batons.forEachIndexed { i, part ->
        val x = (i + 0.5f) * PAS_BATON
        val demie = (size.height * part / 2f).coerceAtLeast(1f)
        drawLine(
            color = if (x <= curseur) avance else reste,
            start = Offset(x, milieu - demie), end = Offset(x, milieu + demie),
            strokeWidth = 4f, cap = StrokeCap.Round
        )
    }
}

/**
 * La hauteur de la barre, la même pour **tous** les styles.
 *
 * ⚠️ Elle vaut aussi pour le style classique, qui n'occupe que le milieu de cette bande : si
 * chaque style prenait la place qui l'arrange, l'écran se réorganiserait à chaque choix — le
 * défaut corrigé en 3.7.
 */
private val HAUTEUR_BARRE = 16.dp

/**
 * La barre de progression, selon le style choisi.
 *
 * Le curseur est toujours à la même abscisse : seule la matière change autour de lui.
 */
private fun DrawScope.dessinerBarre(
    style: StyleBarre,
    progression: Float,
    avance: Color,
    reste: Color,
    phase: Float,
    vague: Vague
) {
    val largeur = size.width
    val milieu = size.height / 2f
    val curseur = largeur * progression

    when (style) {
        StyleBarre.CLASSIQUE -> {
            val epaisseur = size.height * 0.5f
            drawRoundRect(
                color = reste,
                topLeft = Offset(0f, milieu - epaisseur / 2f),
                size = Size(largeur, epaisseur),
                cornerRadius = CornerRadius(epaisseur / 2f)
            )
            if (curseur > 0f) {
                drawRoundRect(
                    color = avance,
                    topLeft = Offset(0f, milieu - epaisseur / 2f),
                    size = Size(curseur, epaisseur),
                    cornerRadius = CornerRadius(epaisseur / 2f)
                )
            }
        }

        StyleBarre.ONDULE -> {
            // ⚠️ La vague ne couvre que la partie **déjà jouée**, et la ligne reste droite
            // devant : c'est ce qui rend le curseur lisible d'un coup d'œil.
            drawLine(
                color = reste,
                start = Offset(curseur, milieu),
                end = Offset(largeur, milieu),
                strokeWidth = 4f,
                cap = StrokeCap.Round
            )
            if (curseur > 1f) {
                // ⚠️ Toujours le même tracé, que l'on fait glisser : redessiné à chaque image, il était
                // recalculé par le processeur.
                clipRect(left = -2f, right = curseur) {
                    translate(left = -phase * PENTE_VAGUE) {
                        drawPath(
                            vague.pour(largeur, milieu, size.height * 0.34f), color = avance,
                            style = Stroke(width = 4f, cap = StrokeCap.Round)
                        )
                    }
                }
            }
            drawCircle(color = avance, radius = size.height * 0.22f, center = Offset(curseur, milieu))
        }

        StyleBarre.FORME_ONDE -> {
            // Les hauteurs sont tirées de la position du bâton, pas du hasard : elles ne
            // scintillent donc pas d'une image à l'autre.
            val pas = 7f
            var x = pas / 2f
            var graine = 1
            while (x < largeur) {
                graine = graine * 1103515245 + 12345
                val part = ((graine ushr 16) and 0x7FFF) / 32767f
                val hauteur = size.height * (0.25f + 0.70f * part)
                drawLine(
                    color = if (x <= curseur) avance else reste,
                    start = Offset(x, milieu - hauteur / 2f),
                    end = Offset(x, milieu + hauteur / 2f),
                    strokeWidth = 3f,
                    cap = StrokeCap.Round
                )
                x += pas
            }
        }

        StyleBarre.SEGMENTS -> {
            val pas = 10f
            var x = 0f
            while (x < largeur) {
                drawLine(
                    color = if (x <= curseur) avance else reste,
                    start = Offset(x, milieu),
                    end = Offset(minOf(x + 6f, largeur), milieu),
                    strokeWidth = size.height * 0.42f,
                    cap = StrokeCap.Round
                )
                x += pas
            }
        }

        StyleBarre.POINTS -> {
            val pas = 12f
            var x = pas / 2f
            while (x < largeur) {
                drawCircle(
                    color = if (x <= curseur) avance else reste,
                    radius = size.height * 0.13f,
                    center = Offset(x, milieu)
                )
                x += pas
            }
        }

        StyleBarre.FIL -> {
            drawLine(reste, Offset(0f, milieu), Offset(largeur, milieu), strokeWidth = 2f)
            if (curseur > 0f) {
                drawLine(avance, Offset(0f, milieu), Offset(curseur, milieu), strokeWidth = 2f)
            }
            drawCircle(color = avance, radius = size.height * 0.26f, center = Offset(curseur, milieu))
        }
    }
}

/**
 * Ce qui s'affiche derrière la pochette, selon le réglage de l'interface molette.
 *
 * La pochette floutée est agrandie puis adoucie : c'est le procédé qu'emploient les lecteurs
 * vidéo pour meubler les bords d'une image qui ne remplit pas le cadre, et il donne à l'écran la
 * couleur de l'album sans rien lui emprunter d'autre.
 */
@Composable
private fun FondDePochette(pochette: String?, reglages: EtatReglages, animee: Boolean) {
    when (reglages.fondLecteur) {
        // ⚠️ La pochette floutée ne se mêle à aucune animation : l'une ou l'autre.
        FondLecteur.POCHETTE_FLOUE -> if (pochette != null && !animee) {
            Pochette(
                pochette,
                Modifier
                    .fillMaxSize()
                    .scale(1.35f)
                    .blur(22.dp)
                    .alpha(0.45f),
                coins = 0.dp
            )
            // ⚠️ Le voile n'est pas une coquetterie : le fond couvre maintenant l'écran entier,
            // titres et barre de progression compris. Sans lui, une pochette claire les rendrait
            // illisibles — c'était la raison pour laquelle il ne débordait pas de la pochette.
            Box(
                Modifier
                    .fillMaxSize()
                    .background(MaterialTheme.colorScheme.surface.copy(alpha = 0.32f))
            )
        }

        FondLecteur.COULEUR -> Box(Modifier.fillMaxSize().background(fondUni(reglages)))

        else -> Unit
    }
}

/** La couleur derrière une animation : la teinte choisie, ou celle du thème. */
@Composable
private fun fondUni(reglages: EtatReglages): Color =
    if (reglages.fondLecteur == FondLecteur.COULEUR) {
        Color(COULEURS_FOND.getOrElse(reglages.couleurFondRetro) { COULEURS_FOND.first() }.argb)
    } else MaterialTheme.colorScheme.surfaceContainerLow
