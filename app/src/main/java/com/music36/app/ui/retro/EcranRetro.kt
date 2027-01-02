package com.music36.app.ui.retro

import android.content.Context
import android.media.AudioManager
import android.os.SystemClock
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBars
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ContentCut
import androidx.compose.material.icons.rounded.FastForward
import androidx.compose.material.icons.rounded.Repeat
import androidx.compose.material.icons.rounded.RepeatOne
import androidx.compose.material.icons.rounded.Shuffle
import androidx.compose.material.icons.rounded.Speed
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import com.music36.app.data.FondLecteur
import com.music36.app.data.VUE_PAROLES
import com.music36.app.data.Piste
import com.music36.app.lecture.SortieAudio
import com.music36.app.ui.rememberPortee
import com.music36.app.ui.LocalActions
import com.music36.app.ui.LocalEtatLecture
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import com.music36.app.data.messageDeplacement
import com.music36.app.data.messageEffacement
import com.music36.app.data.messageRangement
import androidx.compose.runtime.rememberUpdatedState
import kotlinx.coroutines.launch
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.ui.graphics.Color
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.TextButton
import androidx.compose.material3.IconButton
import androidx.compose.material3.Icon
import androidx.compose.material.icons.rounded.RestartAlt
import com.music36.app.ui.LocalReglages
import androidx.compose.foundation.isSystemInDarkTheme
import com.music36.app.data.ThemeApplication
import com.music36.app.data.FormatExport
import com.music36.app.data.messageExport
import com.music36.app.data.libelleDeBande
import com.music36.app.data.texteDeBande
import com.music36.app.data.niveauDeBande
import com.music36.app.data.avecBande
import com.music36.app.data.ConfigurationApparence
import com.music36.app.data.avecConfiguration
import android.content.Intent
import com.music36.app.data.resumeAnalyse
import com.music36.app.data.pluriel
import com.music36.app.data.ResultatReecriture
import com.music36.app.data.messageReecriture
import com.music36.app.data.messageReecritureEnLot
import com.music36.app.data.messageDoublons
import com.music36.app.data.correspond
import com.music36.app.data.triDe
import com.music36.app.data.avecTri
import com.music36.app.data.MotifRecherche
import com.music36.app.data.MotifTolerant
import androidx.lifecycle.compose.LifecycleStartEffect
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.withStarted
import com.music36.app.lecture.EcouteSon
import com.music36.app.data.NatureChamp
import com.music36.app.jeux.Jeu
import com.music36.app.jeux.NiveauJeu
import com.music36.app.data.Regle
import com.music36.app.data.ReglageNumerique
import com.music36.app.data.valeurSuivante
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.OutlinedTextField
import androidx.compose.ui.text.input.KeyboardType
import com.music36.app.data.avertissementReecriture
import com.music36.app.jeux.arcade.Bruitages
import com.music36.app.jeux.arcade.EtapeArcade
import com.music36.app.jeux.arcade.OptionsArcade
import com.music36.app.jeux.arcade.PartieArcade
import com.music36.app.lecture.platine.CoupeScratch
import com.music36.app.ui.retro.arcade.EcranArcadeRetro
import com.music36.app.ui.retro.arcade.FondBibliotheque
import com.music36.app.ui.retro.arcade.PaletteArcade
import com.music36.app.ui.retro.arcade.SessionArcade
import com.music36.app.ui.retro.arcade.reliefPossible
import com.music36.app.visuels.Demande
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.awaitCancellation
import kotlinx.coroutines.withContext
import android.content.res.Configuration
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.displayCutout
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.union
import androidx.compose.foundation.layout.width
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.PointerEventType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.text.style.TextAlign

/**
 * L'interface « molette », dans l'esprit des baladeurs à molette d'autrefois.
 *
 * Un seul écran, une pile de menus, et cinq gestes : tourner, appuyer au centre, MENU, précédent,
 * suivant. Rien n'est cliquable dans les listes — tout passe par la molette, sinon ce serait une
 * application tactile ordinaire déguisée. Seuls l'écran de lecture et les quatre boutons posés
 * autour de la molette répondent au doigt : ils commandent des réglages, pas la navigation.
 */
@UnstableApi
@Composable
fun EcranRetro(
    depart: NiveauRetro = NiveauRetro.Racine,
    /** Vrai quand on arrive de l'interface moderne : les réglages proposent d'y retourner. */
    depuisModerne: Boolean = false
) {
    val actions = LocalActions.current
    val etat = LocalEtatLecture.current
    val reglages = LocalReglages.current
    val contexte = LocalContext.current

    val pistes by actions.depot.pistes.collectAsStateWithLifecycle()
    val artistes by actions.depot.artistes.collectAsStateWithLifecycle()
    val albums by actions.depot.albums.collectAsStateWithLifecycle()
    val genres by actions.depot.genres.collectAsStateWithLifecycle()
    val playlists by actions.depot.playlists.collectAsStateWithLifecycle()
    val dossiers by actions.depot.dossiersRacines.collectAsStateWithLifecycle()
    val favoris by actions.depot.pistesFavorites.collectAsStateWithLifecycle()
    val racines by actions.depot.racines.collectAsStateWithLifecycle()
    val analyse by actions.depot.analyseur.etat.collectAsStateWithLifecycle()

    // Collecté pour la réactivité : sans cela, le classement des plus écoutés ne bougerait
    // qu'au prochain changement de bibliothèque.
    val statistiques by actions.depot.statistiques.collectAsStateWithLifecycle()

    // Le décodeur employé : la première chose à regarder quand un morceau reste muet.
    val decodeur by com.music36.app.lecture.SortieAudio.decodeur.collectAsStateWithLifecycle()

    val pile = remember { mutableStateListOf(*pileDeDepart(depart).toTypedArray()) }
    val selections = remember { mutableStateMapOf<String, Int>() }
    var volumeAffiche by remember { mutableStateOf<Int?>(null) }
    var mode by remember { mutableStateOf(ModeMolette.VOLUME) }
    var lettreRepere by remember { mutableStateOf<String?>(null) }
    // Le bouton ABC : la molette saute alors d'une lettre à l'autre au lieu d'avancer ligne à
    // ligne. Sur trois mille titres, atteindre le M demandait des centaines de crans.
    var modeAlphabet by remember { mutableStateOf(false) }
    val demandes = actions.app.demandes
    var remiseAZeroDemandee by remember { mutableStateOf(false) }
    // Le bilan d'analyse ne s'affiche que pour une analyse **demandée ici** : celle du
    // démarrage ne doit pas ouvrir une fenêtre par-dessus la bibliothèque.
    var analyseAttendue by remember { mutableStateOf(false) }
    var bilanAnalyse by remember { mutableStateOf<String?>(null) }
    // ⚠️ Proposé **au moment du refus**, et non enfoui dans un réglage : c'est là que l'on
    // comprend de quoi il s'agit. Sans cela, la playlist change dans l'application, le fichier
    // reste en l'état, et il faut deviner où aller.
    var ecritureADemander by remember { mutableStateOf(false) }
    // ⚠️ La teinte en cours d'essai n'est **pas** enregistrée : tant qu'on tourne, elle ne vit
    // qu'ici. C'est ce qui permet de parcourir le cercle entier puis de repartir avec MENU sans
    // avoir rien changé — et ce qui évite d'écrire dans les réglages à chaque cran.
    var teinteApercu by remember { mutableStateOf<Float?>(null) }
    // Même principe pour les réglages continus : la valeur essayée ne quitte pas l'écran tant
    // qu'on n'a pas validé.
    var valeurApercu by remember { mutableStateOf<Float?>(null) }
    // La recherche du menu ouvert : `null` quand elle est fermée. Elle ne survit pas à un
    // changement de menu — chercher « emi » dans les artistes ne veut rien dire dans les albums.
    var recherche by remember { mutableStateOf<String?>(null) }
    // Ce qui s'écrit au clavier : un titre à chercher, le nom d'une playlist.
    var saisie by remember { mutableStateOf<SaisieRetro?>(null) }
    // La ligne de paroles désignée à la molette ; `null` : l'écran suit le chant.
    var ligneChoisie by remember { mutableStateOf<Int?>(null) }
    // La partie en cours, quand on joue. Relancer en fabrique une neuve.
    var session by remember { mutableStateOf<SessionJeu?>(null) }
    var relances by remember { mutableIntStateOf(0) }
    // Vortex, Casse-briques ou Bibliothèque.
    var arcade by remember { mutableStateOf<SessionArcade?>(null) }
    val reliefPossible = remember { reliefPossible(contexte) }
    // Lu par l'écran des réglages : le fichier de l'image, lui, ne prévient pas quand il change.
    var fondDeJeu by remember { mutableIntStateOf(0) }
    val dernierFiltre = remember { MemoRetro() }
    val infosEgaliseur by actions.app.egaliseur.infos.collectAsStateWithLifecycle()
    var momentLettre by remember { mutableLongStateOf(0L) }
    var dernierCran by remember { mutableLongStateOf(0L) }

    val audio = remember { contexte.getSystemService(Context.AUDIO_SERVICE) as AudioManager }
    val volumeMax = remember { audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC) }

    val niveau = pile.last()
    val cleNiveau = niveau.cleSelection

    /**
     * Le cadran d'un niveau, quand ce niveau en est un.
     *
     * ⚠️ Les bandes de l'égaliseur n'ont pas de bornes écrites d'avance : elles viennent du
     * matériel, un téléphone en propose cinq et un autre dix, avec des plages de gain
     * différentes. C'est pourquoi le cadran est construit ici et non déclaré dans le modèle.
     */
    fun cadranDe(ouvert: NiveauRetro): CadranRetro? = when (ouvert) {
        is NiveauRetro.ParamNombre -> CadranRetro(
            libelle = ouvert.reglage.libelle,
            explication = ouvert.reglage.explication,
            minimum = ouvert.reglage.minimum,
            maximum = ouvert.reglage.maximum,
            pas = ouvert.reglage.pas,
            texte = { ouvert.reglage.texte(it) }
        )

        is NiveauRetro.ParamBande -> CadranRetro(
            libelle = libelleDeBande(ouvert.frequence),
            explication = "Le niveau de cette bande. Régler une bande à la main quitte le " +
                "préréglage en cours.",
            minimum = infosEgaliseur.gainMin.toFloat(),
            maximum = infosEgaliseur.gainMax.toFloat(),
            pas = 100f,
            texte = { texteDeBande(it) }
        )

        is NiveauExtra.PointDeBoucle -> CadranRetro(
            libelle = ouvert.titre,
            explication = "Un dixième de seconde par cran.",
            minimum = 0f,
            maximum = actions.lecteur.etat.value.duree.coerceAtLeast(1_000).toFloat(),
            pas = 100f,
            texte = { texteDePosition(it.toLong()) }
        )

        else -> null
    }

    /** La valeur enregistrée pour ce cadran. */
    fun valeurDe(ouvert: NiveauRetro): Float = when (ouvert) {
        is NiveauRetro.ParamNombre -> ouvert.reglage.valeurDe(reglages)
        is NiveauRetro.ParamBande -> niveauDeBande(reglages, ouvert.index)
        is NiveauExtra.PointDeBoucle -> actions.lecteur.boucle.value
            ?.let { if (ouvert.estDebut) it.debut else it.fin }?.toFloat() ?: 0f
        else -> 0f
    }

    // L'aperçu de la barre de couleurs doit savoir sur quel fond il se posera : c'est le thème
    // de la vue molette qui le décide, pas celui de l'interface classique.
    val sombreRetro = when (
        ThemeApplication.entries.getOrElse(reglages.themeRetro) { ThemeApplication.SOMBRE }
    ) {
        ThemeApplication.SYSTEME -> isSystemInDarkTheme()
        ThemeApplication.CLAIR -> false
        else -> true
    }

    /** Les playlists cochées dans l'écran de choix, remises à zéro à chaque ouverture. */
    val choixPlaylists = remember { mutableStateListOf<Long>() }

    fun ouvrir(suivant: NiveauRetro) {
        // ⚠️ Toujours sur la première ligne : deux confirmations de même titre partagent leur place, et la
        // seconde s'ouvrait avec « Effacer définitivement » déjà surligné.
        if (suivant is NiveauRetro.Confirmation || suivant is NiveauRetro.ActionsLongues) {
            selections.remove(suivant.cleSelection)
        }
        // ⚠️ Ici et nulle part ailleurs : cochées pour un titre puis abandonnées, elles servaient au suivant.
        if (suivant is NiveauRetro.ChoixPlaylist || suivant is NiveauRetro.ChoixExport) choixPlaylists.clear()
        if (pile.lastOrNull() != suivant) pile.add(suivant)
    }

    /** Referme le niveau courant, comme le bouton MENU. */
    fun fermer() {
        if (pile.size > 1) pile.removeAt(pile.lastIndex)
    }

    fun jouer(liste: List<Piste>, index: Int, aleatoire: Boolean) {
        if (liste.isEmpty()) return
        if (aleatoire) actions.lecteur.toutMelanger(liste) else actions.lecteur.jouer(liste, index)
        ouvrir(NiveauRetro.Lecture)
    }

    // Le souvenir des listes triées survit aux recompositions — il y en a deux par seconde
    // pendant la lecture, et la bibliothèque n'a pas à être retriée à chacune.
    val memo = remember { MemoRetro() }
    val portee = rememberPortee()


    val creerM3u = rememberLauncherForActivityResult(
        ActivityResultContracts.CreateDocument("audio/x-mpegurl")
    ) { destination ->
        val uris = demandes.titresARanger()
        if (destination == null) return@rememberLauncherForActivityResult
        if (uris == null) {
            actions.app.portee.launch { actions.depot.retirerFichierVide(destination) }
            actions.message(DemandesEnAttente.PERDUE)
            return@rememberLauncherForActivityResult
        }
        portee.launch {
            val (nom, ecriture) = actions.depot.creerPlaylistDansFichier(destination, uris)
            actions.message(
                listOfNotNull(
                    if (uris.isEmpty()) "Playlist « $nom » créée"
                    else "Playlist « $nom » créée avec ${uris.size} titre${pluriel(uris.size)}",
                    avertissementReecriture(ecriture)
                ).joinToString(" — ")
            )
            fermer()
        }
    }

    val choixM3u = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { fichier ->
        if (fichier == null) return@rememberLauncherForActivityResult
        portee.launch {
            val reconnus = actions.depot.importerPlaylist(
                fichier,
                fichier.lastPathSegment?.substringAfterLast('/')?.substringBeforeLast('.')
                    ?: "Playlist importée"
            )
            actions.message(
                when (reconnus) {
                    null -> "Ce fichier n'a pas pu être lu comme une playlist"
                    0 -> "Aucun titre de cette playlist n'est dans la bibliothèque"
                    else -> "Playlist importée : $reconnus titre${pluriel(reconnus)}"
                }
            )
        }
    }

    val choixFondDeJeu = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocument()
    ) { fichier ->
        if (fichier == null) return@rememberLauncherForActivityResult
        portee.launch {
            val lue = withContext(Dispatchers.IO) { FondBibliotheque.choisir(contexte, fichier) }
            fondDeJeu++
            actions.message(if (lue) "Image choisie" else "Cette image n'a pas pu être lue")
        }
    }

    val choixDossierDImages = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocumentTree()
    ) { dossier ->
        if (dossier == null) return@rememberLauncherForActivityResult
        // Lecture seule, et pour de bon : le diaporama retrouve ses images au prochain lancement.
        val garde = runCatching {
            contexte.contentResolver.takePersistableUriPermission(
                dossier, android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION
            )
        }.isSuccess
        if (garde) actions.depot.choisirDossierDImages(dossier.toString())
        else actions.message("Ce dossier n'est pas accessible")
    }

    val dossierExport = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocumentTree()
    ) { destination ->
        val demande = demandes.playlistsAExporter()
        if (destination == null) return@rememberLauncherForActivityResult
        if (demande == null) {
            actions.message(DemandesEnAttente.PERDUE)
            return@rememberLauncherForActivityResult
        }
        val (format, ids) = demande
        portee.launch {
            actions.message(
                messageExport(actions.depot.exporterPlaylists(ids, destination, format))
            )
        }
    }

    val choixDossier = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocumentTree()
    ) { destination ->
        val aDeplacer = demandes.fichiersADeplacer()
        if (destination == null) return@rememberLauncherForActivityResult
        if (aDeplacer == null) {
            actions.message(DemandesEnAttente.PERDUE)
            return@rememberLauncherForActivityResult
        }
        val visees = actions.depot.pistes.value.filter { it.uri in aDeplacer.toHashSet() }
        portee.launch {
            actions.message(messageDeplacement(actions.depot.deplacerFichiers(visees, destination)))
        }
    }

    fun agir(action: ActionRetro) {
        when (action) {
            is ActionRetro.ToutCocher -> {
                // Tout cocher, ou tout décocher si tout l'était déjà : une seule ligne pour les
                // deux gestes, comme la case d'en-tête d'un tableau.
                val complet = action.ids.isNotEmpty() && choixPlaylists.containsAll(action.ids)
                choixPlaylists.clear()
                if (!complet) choixPlaylists.addAll(action.ids)
            }

            is ActionRetro.BasculerChoix ->
                if (action.id in choixPlaylists) choixPlaylists.remove(action.id)
                else choixPlaylists.add(action.id)

            is ActionRetro.ValiderChoix -> {
                if (action.ids.isEmpty()) {
                    actions.message("Cochez au moins une playlist")
                } else {
                    val ids = action.ids.toList()
                    portee.launch {
                        val resultats = ids.map { id ->
                            val nom = actions.depot.playlists.value
                                .firstOrNull { it.playlist.id == id }?.playlist?.nom
                                .orEmpty()
                            nom to actions.depot.ajouterAPlaylist(id, action.uris)
                        }
                        actions.message(messageRangement(resultats))
                        if (resultats.any {
                                it.second.reecriture == ResultatReecriture.LECTURE_SEULE
                            }
                        ) {
                            ecritureADemander = true
                        }
                    }
                    choixPlaylists.clear()
                    fermer()
                }
            }

            is ActionRetro.ChoisirFond ->
                actions.depot.modifierReglages { it.avecFond(action.fond) }

            is ActionRetro.ChoisirVue -> {
                actions.depot.modifierReglages {
                    if (action.vue == VUE_PAROLES) it.avecFond(FondLecteur.PAROLES)
                    else it.avecAnimation(if (action.vue < 0) null else AnimationRetro.de(action.vue))
                }
                // Depuis le menu du bouton central, on revient voir le résultat dans le lecteur.
                if (NiveauRetro.ActionsPiste in pile && NiveauRetro.Lecture in pile) {
                    while (pile.size > 1 && pile.last() != NiveauRetro.Lecture) fermer()
                }
            }

            is ActionRetro.ChoisirVisuel -> {
                actions.depot.modifierReglages { it.avecVisuel(Demande.lire(action.texte)) }
                if (NiveauRetro.ActionsPiste in pile && NiveauRetro.Lecture in pile) {
                    while (pile.size > 1 && pile.last() != NiveauRetro.Lecture) fermer()
                }
            }

            is ActionRetro.ChoisirDossierDImages -> choixDossierDImages.launch(null)

            is ActionRetro.ChoisirCouleurFond ->
                actions.depot.modifierReglages { it.copy(couleurFondRetro = action.index) }

            is ActionRetro.ChoisirStyleMolette ->
                actions.depot.modifierReglages { it.copy(styleMolette = action.style.ordinal) }

            is ActionRetro.ChoisirCouleurMolette ->
                actions.depot.modifierReglages { it.copy(couleurMolette = action.index) }

            is ActionRetro.ChoisirEffetMolette ->
                actions.depot.modifierReglages { it.copy(effetMolette = action.effet.ordinal) }

            is ActionRetro.ChoisirThemeRetro ->
                actions.depot.modifierReglages { it.copy(themeRetro = action.ordinal) }

            is ActionRetro.ChoisirAmbiance ->
                actions.depot.modifierReglages {
                    it.copy(
                        themeCouleurRetro = action.theme.ordinal,
                        teinteRetro = action.teinte
                    )
                }

            is ActionRetro.ChoisirStyleBarre ->
                actions.depot.modifierReglages { it.copy(styleBarre = action.ordinal) }

            is ActionRetro.BasculerLisere ->
                actions.depot.modifierReglages { it.copy(lisereLecteur = action.actif) }

            is ActionRetro.Deplacer -> {
                demandes.deplacer(action.uris)
                choixDossier.launch(null)
            }

            is ActionRetro.Analyser -> {
                analyseAttendue = true
                actions.depot.analyser(complet = action.complet)
                actions.message(
                    if (action.complet) "Analyse complète lancée" else "Analyse lancée"
                )
            }

            is ActionRetro.ReecrirePlaylist -> portee.launch {
                val resultat = actions.depot.repercuterDansLeFichier(action.id)
                actions.message(messageReecriture(resultat))
                if (resultat == ResultatReecriture.LECTURE_SEULE) ecritureADemander = true
            }

            is ActionRetro.ReecrireToutes -> portee.launch {
                val avecFichier = actions.depot.playlists.value
                    .filter { it.playlist.source != null }
                var ecrits = 0
                var refuses = 0
                avecFichier.forEach { garnie ->
                    when (actions.depot.repercuterDansLeFichier(garnie.playlist.id)) {
                        ResultatReecriture.ECRIT -> ecrits++
                        ResultatReecriture.SANS_FICHIER, ResultatReecriture.DESACTIVE -> Unit
                        else -> refuses++
                    }
                }
                actions.message(
                    messageReecritureEnLot(
                        ecrits = ecrits,
                        refuses = refuses,
                        sansFichier = actions.depot.playlists.value.size - avecFichier.size
                    )
                )
                if (refuses > 0) ecritureADemander = true
            }

            is ActionRetro.ReprendreEcartes -> {
                portee.launch { actions.depot.reprendreLesFichiersEcartes() }
                actions.message("Analyse lancée : les playlists écartées vont revenir")
            }

            is ActionRetro.NettoyerPlaylists -> portee.launch {
                actions.message(messageDoublons(actions.depot.nettoyerLesPlaylists()))
            }

            is ActionRetro.ImporterM3u -> choixM3u.launch(arrayOf("*/*"))

            is ActionRetro.NouvellePlaylist -> {
                demandes.ranger(action.uris)
                // Le sélecteur d'Android demande le dossier **et** le nom : rien à saisir à la
                // molette, et le fichier est créé là où l'utilisateur l'a voulu.
                creerM3u.launch("Ma playlist.m3u")
            }

            is ActionRetro.PartagerPlaylists -> {
                if (action.ids.isEmpty()) {
                    actions.message("Cochez au moins une playlist")
                } else {
                    portee.launch {
                        val fichiers = actions.depot.preparerPartage(action.ids, action.format)
                        if (fichiers.isEmpty()) {
                            actions.message("Partage impossible")
                        } else {
                            partager(contexte, fichiers, action.format.mime)
                        }
                    }
                }
            }

            // ⚠️ L'export part **de toutes** les playlists : cocher une sélection à la molette
            // demanderait un écran de plus pour un geste qu'on fait une fois par an.
            is ActionRetro.ExporterPlaylists -> {
                if (action.ids.isEmpty()) {
                    actions.message("Cochez au moins une playlist")
                } else {
                    demandes.exporter(action.format, action.ids.toList())
                    dossierExport.launch(null)
                }
            }

            is ActionRetro.Noter -> portee.launch { actions.depot.noter(action.uri, action.note) }

            is ActionRetro.CreerIntelligente -> portee.launch {
                val id = actions.depot.creerPlaylistIntelligente(action.nom, action.regles)
                // Le choix du modèle est derrière nous : MENU doit ramener à la liste des
                // playlists, pas proposer d'en créer une seconde.
                if (pile.lastOrNull() == NiveauExtra.ModelesIntelligents) fermer()
                ouvrir(
                    if (action.editer) NiveauExtra.EditeurRegles(id) else NiveauRetro.Playlist(id)
                )
            }

            is ActionRetro.ModifierRegles ->
                portee.launch { actions.depot.modifierRegles(action.id, action.bloc) }

            is ActionRetro.EnregistrerRegle -> {
                while (pile.lastOrNull() is NiveauExtra.EtapeDeRegle) fermer()
                portee.launch {
                    actions.depot.modifierRegles(action.id) { r ->
                        r.copy(
                            regles = if (action.index in r.regles.indices) {
                                r.regles.mapIndexed { i, ancienne ->
                                    if (i == action.index) action.regle else ancienne
                                }
                            } else r.regles + action.regle
                        )
                    }
                }
            }

            is ActionRetro.SaisirValeur -> saisie = SaisieRetro(
                titre = "${action.champ.libelle} ${action.operateur.signe(action.champ)}",
                numerique = action.champ.nature == NatureChamp.NOMBRE
            ) { texte ->
                agir(
                    ActionRetro.EnregistrerRegle(
                        action.id, action.index, Regle(action.champ, action.operateur, texte)
                    )
                )
            }

            is ActionRetro.ChoisirFondDeJeu -> choixFondDeJeu.launch(arrayOf("image/*"))

            is ActionRetro.RetirerFondDeJeu -> {
                FondBibliotheque.retirer(contexte)
                fondDeJeu++
            }

            ActionRetro.SaisirMots -> saisie = SaisieRetro(
                titre = "Mots séparés par des virgules", depart = reglages.mots.texte, vide = true
            ) { texte -> actions.depot.modifierReglages { it.copy(mots = it.mots.copy(texte = texte)) } }

            is ActionRetro.RenommerPlaylist -> saisie = SaisieRetro(
                titre = "Nom de la playlist", depart = action.nom
            ) { nom -> portee.launch { actions.depot.renommerPlaylist(action.id, nom) } }

            is ActionRetro.Executer -> {
                val demande = action.demande
                // On referme d'abord la confirmation : le geste est parti, l'écran n'a plus à
                // proposer de le refaire. Le menu d'où il est parti non plus : il vise un élément disparu.
                fermer()
                if (pile.lastOrNull() is NiveauRetro.ActionsLongues) fermer()
                portee.launch {
                    when (demande.genre) {
                        GenreAction.RETIRER_DE_PLAYLISTS -> {
                            val uri = (demande.cible as? CibleAction.Titre)?.uri
                            if (uri != null) {
                                val sorts = actions.depot.retirerDesPlaylists(uri, demande.playlists)
                                actions.message(
                                    listOfNotNull(
                                        if (demande.playlists.size == 1) "Retiré de la playlist"
                                        else "Retiré de ${demande.playlists.size} playlists",
                                        sorts.firstNotNullOfOrNull(::avertissementReecriture)
                                    ).joinToString(" — ")
                                )
                                if (ResultatReecriture.LECTURE_SEULE in sorts) ecritureADemander = true
                            }
                        }

                        GenreAction.SUPPRIMER_PLAYLIST -> {
                            val id = (demande.cible as? CibleAction.Playlist)?.id
                            if (id != null) {
                                actions.depot.supprimerPlaylist(id)
                                actions.message("Playlist supprimée")
                            }
                        }

                        GenreAction.RETIRER_OCCURRENCE -> {
                            val titre = demande.cible as? CibleAction.Titre
                            val id = titre?.playlistId
                            if (titre != null && id != null) {
                                val resultat = actions.depot.retirerOccurrence(
                                    id, titre.uri, titre.occurrence
                                )
                                actions.message(
                                    if (resultat == null) "Ce titre n'était déjà plus dans la playlist"
                                    else listOfNotNull(
                                        "Retiré de la playlist",
                                        avertissementReecriture(resultat)
                                    ).joinToString(" — ")
                                )
                                if (resultat == ResultatReecriture.LECTURE_SEULE) {
                                    ecritureADemander = true
                                }
                            }
                        }

                        GenreAction.REMPLACER_CONFIGURATION -> {
                            val cible = demande.cible as? CibleAction.Configuration
                            if (cible != null) {
                                actions.depot.modifierReglages {
                                    it.avecConfiguration(
                                        cible.emplacement,
                                        ConfigurationApparence.depuis(
                                            it, System.currentTimeMillis()
                                        )
                                    )
                                }
                                actions.message("${cible.libelle} remplacée")
                            }
                        }

                        GenreAction.SUPPRIMER_CONFIGURATION -> {
                            val cible = demande.cible as? CibleAction.Configuration
                            if (cible != null) {
                                actions.depot.modifierReglages {
                                    it.avecConfiguration(cible.emplacement, null)
                                }
                                // L'écran de l'emplacement n'a plus rien à montrer : on remonte
                                // jusqu'à la liste des trois.
                                if (pile.lastOrNull() is NiveauRetro.ConfigurationRetro) fermer()
                                actions.message("${cible.libelle} supprimée")
                            }
                        }

                        GenreAction.RETIRER_RACINE -> {
                            val uri = (demande.cible as? CibleAction.Racine)?.uri
                            val racine = actions.depot.racines.value.firstOrNull {
                                it.uri == uri
                            }
                            if (racine != null) {
                                actions.depot.supprimerRacine(racine)
                                actions.message("Dossier retiré de la bibliothèque")
                            }
                        }

                        GenreAction.EFFACER_FICHIERS -> {
                            val uris = when (val cible = demande.cible) {
                                is CibleAction.Titre -> listOf(cible.uri)
                                is CibleAction.Groupe -> cible.uris
                                // Une playlist ou un dossier surveillé ne portent aucun
                                // fichier à effacer : les retirer n'efface rien du téléphone.
                                is CibleAction.Playlist, is CibleAction.Racine,
                                is CibleAction.Configuration -> emptyList()
                            }
                            actions.message(
                                messageEffacement(actions.depot.effacerFichiers(uris))
                            )
                        }
                    }
                }
            }
        }
    }

    /**
     * Les lignes du menu, réduites à celles qui répondent à la recherche.
     *
     * ⚠️ **Le même filtre partout** — à l'affichage, à la molette, au bouton central et à
     * l'appui long. Si un seul de ces endroits voyait la liste entière, la ligne surlignée et
     * celle qu'on ouvre ne seraient plus les mêmes.
     */
    fun filtrer(lignes: List<EntreeRetro>): List<EntreeRetro> {
        val texte = recherche?.takeIf { it.isNotBlank() } ?: return lignes
        // ⚠️ Mémorisé sur la liste **et** le motif : chaque cran de molette redemande la liste,
        // et refaire la recherche sur des milliers de noms à chaque cran faisait traîner la
        // molette. On ne recalcule que si le menu ou le texte ont changé.
        return dernierFiltre.valeur("filtre", lignes, texte) {
            val motif = MotifRecherche(texte)
            val exactes = lignes.filter { ligne ->
                motif.correspond(ligne.libelle) ||
                    ligne.detail?.let { motif.correspond(it) } == true
            }
            // Rien d'exact : on recommence en pardonnant les fautes de frappe, plutôt que
            // d'afficher une liste vide pour une lettre à côté.
            if (exactes.isNotEmpty()) exactes else {
                val tolerant = MotifTolerant(texte)
                lignes.filter { ligne ->
                    tolerant.correspond(ligne.libelle) ||
                        ligne.detail?.let { tolerant.correspond(it) } == true
                }
            }
        }
    }

    fondDeJeu
    val entrees = filtrer(entreesPour(
        niveau, actions, etat, ::ouvrir, ::fermer, ::jouer,
        choixPlaylists = choixPlaylists.toSet(), agir = ::agir, memo = memo,
        depuisModerne = depuisModerne
    ))

    val selection = (selections[cleNiveau] ?: 0).coerceIn(0, maxOf(entrees.lastIndex, 0))


    /** Referme la recherche en restant sur la ligne visée, retrouvée dans la liste entière. */
    fun quitterLaRecherche(ouvert: NiveauRetro) {
        if (recherche == null) return
        val toutes = entreesPour(
            ouvert, actions, actions.lecteur.etat.value, ::ouvrir, ::fermer, ::jouer,
            choixPlaylists = choixPlaylists.toSet(), agir = ::agir, memo = memo, depuisModerne = depuisModerne
        )
        val visee = filtrer(toutes).getOrNull(selections[ouvert.cleSelection] ?: 0)
        recherche = null
        if (visee != null) selections[ouvert.cleSelection] = toutes.indexOfFirst { it === visee }
    }

    /** Chaque lettre tapée repart du haut des résultats : l'ancienne position ne veut plus rien dire. */
    fun chercher(texte: String?) {
        if (texte == null) return quitterLaRecherche(pile.last())
        recherche = texte
        selections[cleNiveau] = 0
    }

    BackHandler(enabled = recherche != null) { quitterLaRecherche(pile.last()) }
    BackHandler(enabled = recherche == null && pile.size > 1) {
        // En pleine partie, le premier retour ne fait que suspendre.
        if (arcade?.menu() != false) pile.removeAt(pile.lastIndex)
    }

    // La barre de couleurs s'ouvre sur la teinte en cours quand on y revient, et sur celle que
    // l'ambiance propose quand on la découvre.
    LaunchedEffect(niveau) {
        recherche = null
        val ouvert = niveau
        valeurApercu = if (cadranDe(ouvert) != null) valeurDe(ouvert) else null
        teinteApercu = if (ouvert is NiveauRetro.TeintePaletteRetro) {
            if (ouvert.theme.ordinal == reglages.themeCouleurRetro) reglages.teinteRetro
            else ouvert.theme.teinteParDefaut
        } else {
            null
        }
    }

    // Sans autre geste, les paroles reprennent le fil du chant. Un texte sans repères, lui, reste
    // où on l'a laissé : rien ne dirait où revenir.
    LaunchedEffect(ligneChoisie) {
        if (ligneChoisie != null && actions.lecteur.paroles.value?.synchronisees == true) {
            kotlinx.coroutines.delay(5_000)
            ligneChoisie = null
        }
    }
    // Les animations lisent ce qui sort du lecteur, qui garde près de trois secondes d'avance : on
    // tend l'oreille dès que l'écran est visible, sans quoi elles s'ouvriraient sur du vide.
    LifecycleStartEffect(Unit) {
        EcouteSon.commencer()
        onStopOrDispose {
            EcouteSon.arreter()
            arcade?.pause()
        }
    }

    LaunchedEffect(etat.piste?.uri) {
        ligneChoisie = null
        session?.let { if (it.piste.uri != etat.piste?.uri) it.interrompre() }
    }

    // La partie couvre le morceau entier : pas de fondu enchaîné sur ses dernières mesures.
    if (session != null) androidx.compose.runtime.DisposableEffect(Unit) {
        actions.lecteur.demanderLaFinEntiere("jeu", true)
        onDispose { actions.lecteur.demanderLaFinEntiere("jeu", false) }
    }

    // Une partie commence par écouter le morceau, puis le reprend au début.
    val cycle = LocalLifecycleOwner.current.lifecycle
    LaunchedEffect(niveau, relances) {
        val ouvert = niveau as? NiveauExtra.Partie
        val piste = actions.lecteur.etat.value.piste
        if (ouvert == null || piste == null) {
            session = null
            return@LaunchedEffect
        }
        val actuels = actions.depot.etatReglages.value
        val neuve = SessionJeu(
            ouvert.jeu,
            NiveauJeu.entries.getOrElse(actuels.niveauJeu) { NiveauJeu.FACILE },
            molette = !actuels.jeuAuxDoigts, piste = piste
        )
        session = neuve
        val carte = actions.app.cartes.obtenir(piste)
        // Application cachée pendant l'écoute : la partie attend qu'on la voie.
        cycle.withStarted {}
        // Le titre a changé entre-temps : cette carte n'est pas la sienne, on recommence avec lui.
        if (actions.lecteur.etat.value.piste?.uri != piste.uri) {
            relances++
            return@LaunchedEffect
        }
        actions.lecteur.effacerLaBoucle()
        actions.lecteur.allerA(0)
        neuve.preparer(carte, actuels.decalageJeu)
        if (!actions.lecteur.etat.value.enLecture) actions.lecteur.basculerLecture()
    }
    LaunchedEffect(niveau) {
        val ouvert = niveau as? NiveauExtra.Arcade ?: return@LaunchedEffect
        val r = actions.depot.etatReglages.value
        val sons = if (!r.arcadeBruitages) null
        else withContext(Dispatchers.IO) { runCatching { Bruitages(contexte) }.getOrNull() }
        val partie = PartieArcade(
            ouvert.mode,
            OptionsArcade(
                r.arcadeBonus, r.arcadeAssiste, r.arcadeEntrainement, r.arcadeSensibilite
            ),
            graine = System.nanoTime()
        )
        try {
            arcade = SessionArcade(
                partie, { fait, combo -> sons?.jouer(fait, combo) }, actions.app.records::proposerArcade
            )
            awaitCancellation()
        } finally {
            // Quitter en cours de route garde le score s'il est bon.
            actions.app.records.proposerArcade(partie)
            arcade = null
            sons?.fermer()
        }
    }
    LaunchedEffect(session, session?.phase) {
        val finie = session?.takeIf { it.phase == PhaseJeu.FIN } ?: return@LaunchedEffect
        val feuille = finie.feuille ?: return@LaunchedEffect
        finie.record = !finie.perdu && !finie.interrompue && actions.app.records.proposer(
            finie.piste.uri, finie.jeu, finie.niveau, finie.molette, feuille
        )
    }

    // La lettre s'efface d'elle-même quand le doigt s'arrête.
    LaunchedEffect(lettreRepere, momentLettre) {
        if (lettreRepere != null) {
            kotlinx.coroutines.delay(900)
            lettreRepere = null
        }
    }

    /** Quand le doigt s'est posé sur l'anneau. */
    var poucePose by remember { mutableLongStateOf(0L) }
    val platine = actions.app.platine
    val disqueAffiche by platine.affiche.collectAsStateWithLifecycle()
    /** Ce que le pouce a tourné avant de prendre le disque, puis la prise elle-même. */
    val prise = remember { PriseALaMolette() }
    // Plus de disque à l'écran : la molette retrouve le volume.
    LaunchedEffect(disqueAffiche) {
        if (!disqueAffiche) {
            kotlinx.coroutines.delay(400)
            if (mode == ModeMolette.SCRATCH) mode = ModeMolette.VOLUME
        }
    }

    // La jauge de volume s'efface d'elle-même, comme sur l'appareil d'origine.
    LaunchedEffect(volumeAffiche) {
        if (volumeAffiche != null) {
            kotlinx.coroutines.delay(1_200)
            volumeAffiche = null
        }
    }

    fun tourner(sens: Int) {
        val ouvert = pile.last()
        // Ces jeux suivent le doigt, pas les crans : voir `suivreLePouce`.
        if (ouvert is NiveauExtra.Arcade) return
        // La barre de couleurs : la molette y déplace la teinte, et rien d'autre.
        if (ouvert is NiveauRetro.TeintePaletteRetro) {
            val depart = teinteApercu ?: ouvert.theme.teinteParDefaut
            teinteApercu = teinteSuivante(depart, sens)
            return
        }
        // Un cadran : la molette y déplace une valeur entre deux bornes, sans boucler.
        val cadran = cadranDe(ouvert)
        if (cadran != null) {
            val depart = valeurApercu ?: valeurDe(ouvert)
            valeurApercu = (depart + sens * cadran.pas)
                .coerceIn(cadran.minimum, cadran.maximum)
            return
        }
        if (ouvert is NiveauExtra.Partie) {
            session?.tourner(sens)
            return
        }
        if (ouvert == NiveauExtra.EcranParoles) {
            val paroles = actions.lecteur.paroles.value ?: return
            val depart = ligneChoisie ?: paroles.ligneA(actions.lecteur.positionExacte())
            ligneChoisie = (depart + sens).coerceIn(0, paroles.lignes.lastIndex)
            return
        }
        if (ouvert == NiveauRetro.Lecture) {
            when (mode) {
                ModeMolette.VOLUME -> {
                    audio.adjustStreamVolume(
                        AudioManager.STREAM_MUSIC,
                        if (sens > 0) AudioManager.ADJUST_RAISE else AudioManager.ADJUST_LOWER,
                        0
                    )
                    volumeAffiche = audio.getStreamVolume(AudioManager.STREAM_MUSIC)
                }

                ModeMolette.POSITION -> actions.lecteur.avancerDe(sens * PAS_POSITION)

                ModeMolette.VITESSE -> {
                    val vitesse = (actions.depot.etatReglages.value.vitesse + sens * 0.05f)
                        .coerceIn(0.5f, 2.5f)
                    actions.lecteur.reglerVitesse(Math.round(vitesse * 20) / 20f)
                }

                ModeMolette.TONALITE -> actions.depot.modifierReglages {
                    val reglage = ReglageNumerique.TONALITE
                    reglage.appliquer(it, valeurSuivante(reglage, it.tonalite, sens))
                }

                // Souris ou bouton rotatif : au doigt, `suivreLePouce` tient le disque.
                ModeMolette.SCRATCH -> platine.donnerUnCoup(sens)
            }
            return
        }
        val liste = filtrer(entreesPour(
            ouvert, actions, actions.lecteur.etat.value, ::ouvrir, ::fermer, ::jouer,
            choixPlaylists = choixPlaylists.toSet(), agir = ::agir, memo = memo,
            depuisModerne = depuisModerne
        ))
        if (liste.isEmpty()) return
        // On repart de la sélection réellement affichée : la liste a pu changer de taille
        // (analyse en cours, playlist modifiée) depuis le dernier cran.
        val depart = (selections[ouvert.cleSelection] ?: 0).coerceIn(0, liste.lastIndex)
        val arrivee = if (modeAlphabet) {
            sautAlphabetique(liste.map { it.libelle }, depart, sens)
        } else {
            (depart + sens).coerceIn(0, liste.lastIndex)
        }
        selections[ouvert.cleSelection] = arrivee

        // Repère alphabétique. En mode ABC il est le repère principal, donc toujours affiché ;
        // sinon il n'apparaît que sur une liste assez longue pour qu'on s'y perde, et seulement
        // quand les crans s'enchaînent — un cran isolé se lit très bien.
        val maintenant = SystemClock.elapsedRealtime()
        if (modeAlphabet ||
            (estAlphabetique(ouvert) && doitAfficherLaLettre(liste.size, maintenant - dernierCran))
        ) {
            lettreRepere = initialeDe(liste[arrivee].libelle)
            momentLettre = maintenant
        }
        dernierCran = maintenant
    }

    /**
     * Le menu d'actions, ouvert par deux secondes d'appui au centre.
     *
     * ⚠️ On relit la liste au moment du geste plutôt que de se fier à celle de la composition :
     * la bibliothèque peut avoir changé entre-temps, et agir sur une ligne périmée reviendrait à
     * effacer le mauvais fichier.
     */
    fun appuiLong() {
        val ouvert = pile.last()
        if (ouvert is NiveauRetro.Confirmation) return
        // Depuis la lecture, le centre maintenu ouvre le menu du morceau : noter, paroles,
        // passage à répéter, tonalité — sans lâcher la molette.
        if (ouvert is NiveauExtra.Partie || ouvert is NiveauExtra.Arcade) return
        if (ouvert == NiveauRetro.Lecture) {
            if (actions.lecteur.etat.value.actif) ouvrir(NiveauRetro.ActionsPiste)
            return
        }
        val liste = filtrer(entreesPour(
            ouvert, actions, actions.lecteur.etat.value, ::ouvrir, ::fermer, ::jouer,
            choixPlaylists = choixPlaylists.toSet(), agir = ::agir, memo = memo,
            depuisModerne = depuisModerne
        ))
        val choix = (selections[ouvert.cleSelection] ?: 0).coerceIn(0, maxOf(liste.lastIndex, 0))
        val cible = liste.getOrNull(choix)?.cible ?: return
        quitterLaRecherche(ouvert)
        ouvrir(NiveauRetro.ActionsLongues(cible))
    }

    /** Le même menu, pour un lecteur d'écran : il ne sait pas maintenir le centre de la molette. */
    fun actionsDe(ligne: EntreeRetro) {
        ligne.cible?.let {
            quitterLaRecherche(pile.last())
            ouvrir(NiveauRetro.ActionsLongues(it))
        }
    }

    fun suivreLePouce(pouce: Pouce) {
        if (pouce.pose) poucePose = SystemClock.elapsedRealtime()
        if (pouce.pose) prise.poser()
        if (pile.last() == NiveauRetro.Lecture && mode == ModeMolette.SCRATCH) prise.tourner(pouce, platine)
        else arcade?.pointer(pouce) ?: session?.pointer(pouce)
    }

    /** Au doigt, les jeux et le disque suivent sa place : les crans y feraient double emploi. */
    fun cranDuDoigt(sens: Int) {
        val ouvert = pile.last()
        if (ouvert is NiveauExtra.Partie || ouvert == NiveauRetro.Lecture && mode == ModeMolette.SCRATCH) return
        tourner(sens)
    }

    fun appuyer(zone: ZoneMolette) {
        val ouvert = pile.last()
        // Un tout petit va-et-vient n'est pas un appui sur le bouton qui se trouvait dessous.
        if (prise.aTourne) return
        // En jeu, le pouce qui se place en haut, tient là, puis se relève ne demandait pas MENU.
        val place = zone != ZoneMolette.CENTRE && SystemClock.elapsedRealtime() - poucePose > DUREE_PLACEMENT
        if (place && (arcade?.enJeu == true || session?.enJeuALaMolette == true)) return
        val jeu = arcade
        if (ouvert is NiveauExtra.Arcade && jeu != null) {
            // ⚠️ Un pouce qui se pose et se relève pendant la partie ne doit ni changer de titre,
            // ni quitter le jeu : MENU suspend d'abord, et les autres attendent la pause.
            val enJeu = jeu.enJeu
            when (zone) {
                ZoneMolette.CENTRE -> jeu.centre()
                ZoneMolette.MENU -> if (jeu.menu()) fermer()
                ZoneMolette.PRECEDENT -> if (!enJeu) actions.lecteur.precedent()
                ZoneMolette.SUIVANT -> if (!enJeu) actions.lecteur.suivant()
                ZoneMolette.LECTURE -> if (!enJeu) actions.lecteur.basculerLecture()
            }
            return
        }
        when (zone) {
            // ⚠️ MENU ferme d'abord la recherche : on revient au menu entier, pas au précédent.
            ZoneMolette.MENU -> when {
                recherche != null -> quitterLaRecherche(ouvert)
                // À la molette, le haut est aussi une place où jouer : MENU suspend d'abord.
                session?.enJeuALaMolette == true && actions.lecteur.etat.value.enLecture ->
                    actions.lecteur.basculerLecture()
                pile.size > 1 -> pile.removeAt(pile.lastIndex)
            }
            ZoneMolette.CENTRE ->
                if (cadranDe(ouvert) != null) {
                    // C'est ici que la valeur essayée devient la valeur retenue.
                    val valeur = valeurApercu ?: valeurDe(ouvert)
                    when (ouvert) {
                        is NiveauRetro.ParamNombre -> actions.depot.modifierReglages {
                            ouvert.reglage.appliquer(it, valeur)
                        }

                        is NiveauRetro.ParamBande -> actions.depot.modifierReglages {
                            avecBande(it, ouvert.index, valeur, infosEgaliseur.bandes.size)
                        }

                        is NiveauExtra.PointDeBoucle ->
                            if (ouvert.estDebut) actions.lecteur.poserDebutDeBoucle(valeur.toLong())
                            else actions.lecteur.poserFinDeBoucle(valeur.toLong())

                        else -> Unit
                    }
                    fermer()
                } else if (ouvert is NiveauRetro.TeintePaletteRetro) {
                    // C'est ici, et nulle part ailleurs, que le choix s'enregistre.
                    agir(
                        ActionRetro.ChoisirAmbiance(
                            ouvert.theme,
                            teinteApercu ?: ouvert.theme.teinteParDefaut
                        )
                    )
                    fermer()
                } else if (ouvert == NiveauExtra.EcranParoles) {
                    val paroles = actions.lecteur.paroles.value
                    val ligne = ligneChoisie?.let { paroles?.lignes?.getOrNull(it) }
                    if (ligne != null && paroles?.synchronisees == true) {
                        actions.lecteur.allerA(ligne.instant)
                        ligneChoisie = null
                    } else {
                        actions.lecteur.basculerLecture()
                    }
                } else if (ouvert is NiveauExtra.Partie) {
                    if (session?.phase == PhaseJeu.FIN) relances++
                    else actions.lecteur.basculerLecture()
                } else if (ouvert == NiveauRetro.Lecture) {
                    actions.lecteur.basculerLecture()
                } else {
                    val liste = filtrer(entreesPour(
                        ouvert, actions, actions.lecteur.etat.value, ::ouvrir, ::fermer, ::jouer,
                        choixPlaylists = choixPlaylists.toSet(), agir = ::agir, memo = memo,
                        depuisModerne = depuisModerne
                    ))
                    val choix = (selections[ouvert.cleSelection] ?: 0)
                        .coerceIn(0, maxOf(liste.lastIndex, 0))
                    liste.getOrNull(choix)?.action?.invoke()
                    if (pile.last() != ouvert) quitterLaRecherche(ouvert)
                }

            // En jeu, « précédent » recommence la partie, et « suivant » ne la gâche pas.
            ZoneMolette.PRECEDENT ->
                if (ouvert !is NiveauExtra.Partie) actions.lecteur.precedent()
                // En pleine partie, un pouce posé à gauche joue la voie de gauche.
                else if (session?.enJeuALaMolette != true || !actions.lecteur.etat.value.enLecture) relances++
            ZoneMolette.SUIVANT ->
                if (ouvert !is NiveauExtra.Partie) actions.lecteur.suivant()
            ZoneMolette.LECTURE ->
                if (session?.enJeuALaMolette != true || !actions.lecteur.etat.value.enLecture) {
                    actions.lecteur.basculerLecture()
                }
        }
    }

    // Une vraie molette — souris, bouton rotatif — vaut un cran par pas, dans les menus comme en jeu.
    val tournerCourant by rememberUpdatedState(::tourner)
    val moletteReelle = Modifier.pointerInput(Unit) {
        awaitPointerEventScope {
            while (true) {
                val evenement = awaitPointerEvent(PointerEventPass.Initial)
                if (evenement.type != PointerEventType.Scroll) continue
                val pas = evenement.changes.sumOf { it.scrollDelta.y.toDouble() }.toFloat()
                evenement.changes.forEach { it.consume() }
                if (pas == 0f) continue
                arcade?.tourner(pas * DEGRES_PAR_PAS) ?: tournerCourant(if (pas > 0) 1 else -1)
            }
        }
    }

    // L'écran et les commandes : l'un sur l'autre en portrait, côte à côte en paysage.
    val ecran: @Composable (Modifier) -> Unit = { place ->
        Surface(
            modifier = place
                // Le liseré du cadre se retire d'un réglage : sur un thème sombre, certains
                // préfèrent que rien ne souligne les bords.
                .border(
                    2.dp,
                    if (reglages.lisereLecteur) MaterialTheme.colorScheme.outlineVariant
                    else Color.Transparent,
                    RoundedCornerShape(10.dp)
                ),
            shape = RoundedCornerShape(10.dp),
            color = MaterialTheme.colorScheme.surfaceContainerLow,
            contentColor = MaterialTheme.colorScheme.onSurface
        ) {
            Box(Modifier.fillMaxSize()) {
                when {
                    niveau == NiveauRetro.Lecture -> CompositionLocalProvider(
                        LocalReliefPossible provides reliefPossible
                    ) {
                        EcranLectureRetro(
                            volume = volumeAffiche,
                            volumeMax = volumeMax,
                            mode = mode,
                            onInfos = { ouvrir(NiveauRetro.ActionsPiste) },
                            onAjouterAPlaylist = {
                                etat.piste?.let {
                                    ouvrir(NiveauRetro.ChoixPlaylist(listOf(it.uri)))
                                }
                            },
                            onAppartenance = {
                                etat.piste?.let { ouvrir(NiveauRetro.Appartenance(it.uri)) }
                            },
                            onParoles = { ouvrir(NiveauExtra.EcranParoles) },
                            onVueSuivante = {
                                actions.depot.modifierReglages { it.vueSuivante(reliefPossible) }
                            }
                        )
                    }

                    niveau is NiveauExtra.Partie -> session?.let { partie ->
                        EcranJeuRetro(
                            session = partie,
                            enLecture = etat.enLecture,
                            vitesse = etat.vitesse,
                            position = {
                                actions.lecteur.positionExacte() -
                                    actions.depot.etatReglages.value.decalageJeu
                            }
                        )
                    }

                    niveau is NiveauExtra.Arcade -> arcade?.let { jeu ->
                        EcranArcadeRetro(
                            session = jeu,
                            palette = PaletteArcade.de(reglages.arcadePalette),
                            relief = reglages.arcade3d && reliefPossible,
                            record = actions.app.records.deArcade(niveau.mode, reglages.arcadeAssiste),
                            surReliefImpossible = {
                                jeu.pause()
                                actions.depot.modifierReglages { it.copy(arcade3d = false) }
                                actions.message("Le relief en demande trop à ce téléphone : retour à plat")
                            }
                        )
                    }

                    niveau == NiveauExtra.EcranParoles -> {
                        val paroles by actions.lecteur.paroles.collectAsStateWithLifecycle()
                        EcranParolesRetro(
                            paroles = paroles,
                            titre = etat.piste?.titre ?: "Paroles",
                            enLecture = etat.enLecture,
                            ligneChoisie = ligneChoisie,
                            position = actions.lecteur::positionExacte
                        )
                    }

                    niveau == NiveauRetro.PlusEcoutes -> MenuRetro(
                        titre = titreDe(niveau, racines.isEmpty()),
                        entrees = entrees,
                        selection = selection,
                        enLecture = etat.enLecture,
                        recherche = recherche,
                        onRecherche = ::chercher,
                        onActions = ::actionsDe,
                        actionSupplementaire = {
                            // ⚠️ Au doigt, pas à la molette : c'est un geste qu'on ne doit
                            // pas pouvoir déclencher en tournant distraitement.
                            IconButton(
                                onClick = { remiseAZeroDemandee = true },
                                modifier = Modifier.size(30.dp).testTag("raz_ecoutes")
                            ) {
                                Icon(
                                    Icons.Rounded.RestartAlt,
                                    contentDescription = "Remettre les compteurs à zéro",
                                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.size(18.dp)
                                )
                            }
                        }
                    )

                    cadranDe(niveau) != null -> EcranNombreRetro(
                        cadran = cadranDe(niveau)!!,
                        valeur = valeurApercu ?: valeurDe(niveau),
                        enLecture = etat.enLecture
                    )

                    niveau is NiveauRetro.TeintePaletteRetro -> EcranTeinteRetro(
                        theme = niveau.theme,
                        teinte = teinteApercu ?: niveau.theme.teinteParDefaut,
                        sombre = sombreRetro,
                        enLecture = etat.enLecture
                    )

                    niveau == NiveauRetro.CoverFlow -> Column(Modifier.fillMaxSize()) {
                        BarreTitreRetro("Cover Flow", etat.enLecture)
                        VueCoverFlow(albums, selection)
                    }

                    // Le sous-menu d'un album se **superpose** au carrousel, qui reste visible
                    // en arrière-plan : on n'a pas quitté Cover Flow, on regarde dedans.
                    niveau is NiveauRetro.CoverFlowAlbum -> {
                        val index = albums.indexOfFirst { it.cle == niveau.cle }.coerceAtLeast(0)
                        Box(Modifier.fillMaxSize()) {
                            VueCoverFlow(albums, index, attenue = true)
                            Column(Modifier.fillMaxSize()) {
                                BarreRechercheRetro(
                                    titreDe(niveau, racines.isEmpty()),
                                    etat.enLecture,
                                    recherche,
                                    ::chercher,
                                    null
                                )
                                Surface(
                                    modifier = Modifier
                                        .fillMaxSize()
                                        .padding(8.dp),
                                    shape = RoundedCornerShape(6.dp),
                                    color = MaterialTheme.colorScheme.surfaceContainer,
                                    contentColor = MaterialTheme.colorScheme.onSurface,
                                    border = BorderStroke(
                                        1.dp,
                                        MaterialTheme.colorScheme.outlineVariant
                                    )
                                ) {
                                    ListeRetro(entrees, selection, ::actionsDe)
                                }
                            }
                        }
                    }

                    else -> MenuRetro(
                        titre = titreDe(niveau, racines.isEmpty()),
                        entrees = entrees,
                        selection = selection,
                        enLecture = etat.enLecture,
                        // Une confirmation n'a que deux lignes : y chercher n'aurait pas de sens.
                        recherche = recherche,
                        onRecherche = if (niveau is NiveauRetro.Confirmation) null else ::chercher,
                        onActions = ::actionsDe,
                        actionSupplementaire = if (niveau is NiveauRetro.Playlist) {
                            {
                                BoutonTriRetro(triDe(reglages, niveau.id)) {
                                    actions.depot.modifierReglages {
                                        it.avecTri(niveau.id, triDe(it, niveau.id).suivant())
                                    }
                                    // Le haut de la liste : après un tri, la ligne surlignée
                                    // ne désignerait plus le même titre.
                                    selections[cleNiveau] = 0
                                }
                            }
                        } else {
                            null
                        }
                    )
                }

                LettreRepere(lettreRepere)

                // ⚠️ Cette vue n'a pas de bandeau de messages : sans cet encart, un fichier
                // qu'Android refuse de décoder ne produirait qu'un silence inexpliqué.
                etat.erreur?.let { erreur ->
                    Surface(
                        modifier = Modifier
                            .align(Alignment.BottomCenter)
                            .fillMaxWidth()
                            .padding(6.dp),
                        shape = RoundedCornerShape(6.dp),
                        color = MaterialTheme.colorScheme.errorContainer,
                        contentColor = MaterialTheme.colorScheme.onErrorContainer
                    ) {
                        Text(
                            erreur,
                            style = MaterialTheme.typography.labelSmall,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp)
                        )
                    }
                }
            }
        }

    }

    val commandes: @Composable () -> Unit = {
        // Les quatre boutons occupent les coins que la molette laisse libres : avance/recul et
        // vitesse en haut, aléatoire et répétition en bas.
        // Bornée ici : sur une tablette, la molette prendrait la moitié de l'écran.
        // Et debout, jamais plus de la moitié de la hauteur : en écran partagé, il ne restait qu'une ligne de menu.
        val fenetre = LocalConfiguration.current
        val largeurMax = if (fenetre.orientation == Configuration.ORIENTATION_LANDSCAPE) 520.dp
        else minOf(520f, fenetre.screenHeightDp * 0.5f / 0.70f).dp
        // ⚠️ Tourner l'appareil refait la molette sans dire que le doigt s'est levé : le disque restait tenu,
        // et le bouton central muet.
        androidx.compose.runtime.DisposableEffect(Unit) {
            onDispose {
                if (prise.aTourne) platine.lacher()
                prise.poser()
            }
        }
        Box(Modifier.widthIn(max = largeurMax).fillMaxWidth(), contentAlignment = Alignment.Center) {
            Molette(
                enLecture = etat.enLecture,
                onCran = ::cranDuDoigt,
                onZone = ::appuyer,
                onAppuiLong = ::appuiLong,
                onPouce = ::suivreLePouce,
                // ⚠️ Le relevé, et lui seul, rend le disque : rendu plus tôt, il restait tenu et la musique
                // coupée ; rendu plus tard, le premier appui au centre se perdait.
                onPouceLeve = {
                    if (prise.aTourne) {
                        platine.lacher()
                        prise.poser()
                    }
                },
                modifier = Modifier
                    .testTag("molette")
                    .fillMaxWidth(0.70f)
            )

            // Le coin haut-gauche ramène à la lecture en cours, de n'importe quel niveau :
            // remonter la pile menu par menu pour revoir la pochette était une corvée.
            if (niveau != NiveauRetro.Lecture && niveau !is NiveauExtra.Arcade && etat.actif) {
                BoutonCoin(
                    icone = Icons.Rounded.MusicNote,
                    description = "Revenir à la lecture en cours",
                    actif = etat.enLecture,
                    modifier = Modifier.align(Alignment.TopStart).testTag("bouton_lecture_en_cours")
                ) {
                    quitterLaRecherche(pile.last())
                    ouvrir(NiveauRetro.Lecture)
                }
            }

            // Hors de l'écran de lecture, le coin haut-droit porte le saut alphabétique.
            if (niveau != NiveauRetro.Lecture && niveau != NiveauExtra.EcranParoles &&
                niveau !is NiveauExtra.Partie &&
                niveau !is NiveauExtra.Arcade
            ) {
                BoutonCoinTexte(
                    libelle = "ABC",
                    description = "Sauter de lettre en lettre à la molette",
                    actif = modeAlphabet,
                    modifier = Modifier.align(Alignment.TopEnd).testTag("bouton_abc")
                ) { modeAlphabet = !modeAlphabet }
            }

            if (niveau == NiveauRetro.Lecture) {
                BoutonCoin(
                    icone = Icons.Rounded.FastForward,
                    // Avec un disque à l'écran, un second appui le met dans la molette.
                    description = if (disqueAffiche) "Avancer ou reculer, puis scratcher, à la molette"
                    else "Avancer ou reculer à la molette",
                    actif = mode == ModeMolette.POSITION || mode == ModeMolette.SCRATCH,
                    modifier = Modifier.align(Alignment.TopStart).testTag("bouton_position")
                ) {
                    mode = when {
                        mode == ModeMolette.SCRATCH -> ModeMolette.VOLUME
                        mode != ModeMolette.POSITION -> ModeMolette.POSITION
                        disqueAffiche -> ModeMolette.SCRATCH
                        else -> ModeMolette.VOLUME
                    }
                }

                if (mode == ModeMolette.SCRATCH) BoutonCoin(
                    icone = Icons.Rounded.ContentCut,
                    // Le disque est dans la molette : ce coin choisit comment le son se coupe.
                    description = "Coupe du scratch : ${CoupeScratch.de(reglages.coupeScratch).nom}",
                    actif = reglages.coupeScratch != 0,
                    modifier = Modifier.align(Alignment.TopEnd).testTag("bouton_coupe")
                ) { actions.depot.modifierReglages { it.copy(coupeScratch = CoupeScratch.de(it.coupeScratch).suivante.ordinal) } }
                else BoutonCoin(
                    icone = Icons.Rounded.Speed,
                    // Un appui pour la vitesse, un second pour la tonalité, un troisième pour
                    // rendre le volume à la molette.
                    description = "Régler la vitesse, puis la tonalité, à la molette",
                    actif = mode == ModeMolette.VITESSE || mode == ModeMolette.TONALITE,
                    modifier = Modifier.align(Alignment.TopEnd).testTag("bouton_vitesse")
                ) {
                    mode = when (mode) {
                        ModeMolette.VITESSE -> ModeMolette.TONALITE
                        ModeMolette.TONALITE -> ModeMolette.VOLUME
                        else -> ModeMolette.VITESSE
                    }
                }

                BoutonCoin(
                    icone = Icons.Rounded.Shuffle,
                    description = "Lecture aléatoire",
                    actif = etat.aleatoire,
                    modifier = Modifier.align(Alignment.BottomStart).testTag("bouton_aleatoire")
                ) { actions.lecteur.basculerAleatoire() }

                BoutonCoin(
                    icone = if (etat.repetition == Player.REPEAT_MODE_ONE) Icons.Rounded.RepeatOne
                    else Icons.Rounded.Repeat,
                    description = "Répétition",
                    actif = etat.repetition != Player.REPEAT_MODE_OFF,
                    modifier = Modifier.align(Alignment.BottomEnd).testTag("bouton_repetition")
                ) { actions.lecteur.cyclerRepetition() }
            }
        }

        // Le bilan de l'analyse : sans lui, « Analyser les dossiers » ne donnait aucun signe
        // de vie, et rien ne disait si quelque chose avait changé.
        LaunchedEffect(analyse.enCours, analyse.termineeLe, analyse.erreur) {
            if (analyseAttendue && !analyse.enCours &&
                (analyse.termineeLe > 0 || analyse.erreur != null)
            ) {
                analyseAttendue = false
                bilanAnalyse = resumeAnalyse(analyse)
            }
        }

        saisie?.let { demande ->
            DialogueSaisieRetro(demande) { saisie = null }
        }

        if (ecritureADemander) {
            AlertDialog(
                onDismissRequest = { ecritureADemander = false },
                title = { Text("Fichier .m3u non mis à jour") },
                text = {
                    Text(
                        "Android n'autorise ce dossier qu'en lecture : le fichier d'origine " +
                            "n'a pas pu être réécrit. Choisissez à nouveau le même dossier de " +
                            "musique pour accorder l'écriture — rien n'est perdu au passage."
                    )
                },
                confirmButton = {
                    TextButton(onClick = {
                        ecritureADemander = false
                        actions.choisirDossier(premiereRacineEnLectureSeule(actions))
                    }) { Text("Autoriser l'écriture") }
                },
                dismissButton = {
                    TextButton(onClick = { ecritureADemander = false }) { Text("Plus tard") }
                }
            )
        }

        bilanAnalyse?.let { bilan ->
            AlertDialog(
                onDismissRequest = { bilanAnalyse = null },
                title = { Text("Analyse terminée") },
                text = { Text(bilan) },
                confirmButton = {
                    TextButton(onClick = { bilanAnalyse = null }) { Text("J'ai lu") }
                }
            )
        }

        if (remiseAZeroDemandee) {
            AlertDialog(
                onDismissRequest = { remiseAZeroDemandee = false },
                title = { Text("Remettre les compteurs à zéro ?") },
                text = {
                    Text(
                        "Le classement des plus écoutés repartira de rien, et les titres longs " +
                            "reprendront au début. Vos morceaux et vos favoris ne sont pas touchés ; les " +
                            "playlists intelligentes qui comptent les écoutes se recalculeront."
                    )
                },
                confirmButton = {
                    TextButton(onClick = {
                        remiseAZeroDemandee = false
                        portee.launch {
                            actions.depot.reinitialiserStatistiques()
                            actions.message("Compteurs d'écoute remis à zéro")
                        }
                    }) { Text("Remettre à zéro") }
                },
                dismissButton = {
                    TextButton(onClick = { remiseAZeroDemandee = false }) { Text("Annuler") }
                }
            )
        }

        Spacer(Modifier.height(6.dp))
        Text(
            when {
                niveau is NiveauExtra.Arcade -> when (arcade?.etape) {
                    EtapeArcade.JEU, EtapeArcade.DECOMPTE ->
                        "La raquette suit votre pouce · centre : lancer ou pause"
                    EtapeArcade.NIVEAU_FINI, EtapeArcade.PERDU ->
                        "Tournez pour choisir · centre pour valider · MENU quitte"
                    EtapeArcade.PAUSE -> "Centre pour reprendre · MENU quitte"
                    else -> "Tournez pour commencer · MENU quitte"
                }

                niveau is NiveauExtra.Partie && niveau.jeu.surRoute ->
                    if (reglages.jeuAuxDoigts) "Glissez le doigt pour conduire · ⏮ recommence · MENU quitte"
                    else "La voie au-dessus du pouce · centre ou MENU : pause"

                niveau is NiveauExtra.Partie ->
                    if (reglages.jeuAuxDoigts) "Touchez en rythme · ⏮ recommence · MENU quitte"
                    else if (!etat.enLecture) "Centre pour reprendre · ⏮ recommence · MENU quitte"
                    else if (niveau.jeu == Jeu.CIBLES) "Le viseur suit votre pouce · centre ou MENU : pause"
                    else "La piste au-dessus du pouce · centre ou MENU : pause"

                niveau == NiveauExtra.EcranParoles ->
                    "Tournez pour choisir une ligne · centre pour y aller · MENU pour revenir"

                niveau != NiveauRetro.Lecture && modeAlphabet ->
                    "Tournez pour changer de lettre · centre pour valider · ABC pour revenir"

                niveau != NiveauRetro.Lecture ->
                    "Tournez pour choisir · centre pour valider · MENU pour revenir"

                mode == ModeMolette.POSITION ->
                    "Tournez pour avancer ou reculer de 5 s · centre pour lecture/pause"

                mode == ModeMolette.SCRATCH ->
                    "La molette tient le disque · centre : moteur · ciseaux : ${CoupeScratch.de(reglages.coupeScratch).nom}"

                mode == ModeMolette.VITESSE ->
                    "Tournez pour la vitesse · appuyez encore pour la tonalité"

                mode == ModeMolette.TONALITE ->
                    "Tournez pour la tonalité, par demi-ton · centre pour lecture/pause"

                disqueAffiche -> "Volume · prenez le disque du doigt, ou à la molette : bouton avance, deux fois"

                else -> "Volume · touchez l'écran : animations · centre maintenu : menu"
            },
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center
        )
    }

    val configuration = LocalConfiguration.current
    val racine = Modifier
        .fillMaxSize()
        .background(MaterialTheme.colorScheme.background)
        // Le poinçon passe sur le côté en paysage : les barres du système ne suffisent pas.
        .windowInsetsPadding(WindowInsets.systemBars.union(WindowInsets.displayCutout))
        .padding(horizontal = 16.dp, vertical = 10.dp)
        .then(moletteReelle)
    if (configuration.orientation == Configuration.ORIENTATION_LANDSCAPE) {
        // La moitié de la largeur au plus : en écran partagé, les menus n'avaient plus que vingt points.
        val large = minOf(
            (configuration.screenHeightDp * 0.86f).coerceIn(230f, 400f), configuration.screenWidthDp * 0.5f
        ).dp
        Row(racine, verticalAlignment = Alignment.CenterVertically) {
            ecran(Modifier.weight(1f).fillMaxHeight())
            Spacer(Modifier.width(14.dp))
            Column(Modifier.width(large), horizontalAlignment = Alignment.CenterHorizontally) {
                commandes()
            }
        }
    } else {
        Column(racine, horizontalAlignment = Alignment.CenterHorizontally) {
            ecran(Modifier.fillMaxWidth().widthIn(max = 420.dp).weight(1f))
            Spacer(Modifier.height(14.dp))
            commandes()
        }
    }
}

/** Ce que vaut un pas d'une vraie molette, en degrés du doigt : un cran de la nôtre. */
private const val DEGRES_PAR_PAS = 15f
/** Au-delà, un doigt posé sur l'anneau s'y est placé : il n'appuie pas sur le bouton qui est dessous. */
private const val DUREE_PLACEMENT = 350L

/** Le disque dans la molette : un tour de pouce, un tour de disque. */
private class PriseALaMolette {
    var aTourne = false
        private set
    private var amorce = 0f

    fun poser() {
        aTourne = false
        amorce = 0f
    }

    fun tourner(pouce: Pouce, platine: com.music36.app.lecture.platine.Platine) {
        amorce += pouce.degres
        // Deux degrés : assez pour distinguer un appui d'un geste, trop peu pour s'attendre.
        if (!aTourne && kotlin.math.abs(amorce) > 2f) aTourne = platine.saisir()
        if (aTourne) platine.tourner(pouce.degres / 360.0)
    }
}

/** Une valeur à écrire au clavier, et ce qu'on en fait une fois validée. */
private data class SaisieRetro(
    val titre: String,
    val depart: String = "",
    val numerique: Boolean = false,
    /** Ne rien écrire est une réponse. */
    val vide: Boolean = false,
    val valider: (String) -> Unit
)

@Composable
private fun DialogueSaisieRetro(demande: SaisieRetro, fermer: () -> Unit) {
    var texte by remember(demande) { mutableStateOf(demande.depart) }
    val valable = (demande.vide || texte.isNotBlank()) &&
        (!demande.numerique || texte.trim().replace(',', '.').toDoubleOrNull() != null)
    AlertDialog(
        onDismissRequest = fermer,
        title = { Text(demande.titre) },
        text = {
            OutlinedTextField(
                value = texte,
                onValueChange = { texte = it.take(if (demande.vide) 600 else 200) },
                singleLine = true,
                keyboardOptions = KeyboardOptions(
                    keyboardType = if (demande.numerique) KeyboardType.Decimal else KeyboardType.Text
                ),
                modifier = Modifier.testTag("saisie_retro")
            )
        },
        confirmButton = {
            TextButton(
                enabled = valable,
                onClick = {
                    fermer()
                    demande.valider(texte.trim())
                }
            ) { Text("Valider") }
        },
        dismissButton = { TextButton(onClick = fermer) { Text("Annuler") } }
    )
}

/**
 * Ouvre le partage d'Android avec des fichiers déjà écrits.
 *
 * ⚠️ `FLAG_GRANT_READ_URI_PERMISSION` n'est pas décoratif : sans lui, l'application choisie
 * reçoit des URI qu'elle n'a pas le droit de lire, et le partage échoue en silence chez elle.
 */
private fun partager(contexte: android.content.Context, fichiers: List<android.net.Uri>, mime: String) {
    val envoi = Intent(Intent.ACTION_SEND_MULTIPLE).apply {
        type = mime
        putParcelableArrayListExtra(Intent.EXTRA_STREAM, ArrayList(fichiers))
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    }
    val choix = Intent.createChooser(envoi, "Partager les playlists").apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }
    runCatching { contexte.startActivity(choix) }
}

/**
 * Le dossier sur lequel ouvrir le sélecteur quand on vient réautoriser l'écriture.
 *
 * ⚠️ C'est ce qui évite l'erreur la plus facile à commettre : choisir un sous-dossier en croyant
 * réautoriser le dossier surveillé. Le sélecteur s'ouvre alors **sur ce dossier même**, et il n'y
 * a qu'à confirmer.
 */
private fun premiereRacineEnLectureSeule(actions: com.music36.app.ui.ActionsUi): android.net.Uri? =
    actions.depot.racinesEnLectureSeule().firstOrNull()?.uri?.let { android.net.Uri.parse(it) }
