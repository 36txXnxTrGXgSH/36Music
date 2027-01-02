package com.music36.app.lecture

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.media.AudioManager
import android.os.Handler
import android.util.Log
import android.os.Looper
import androidx.core.content.ContextCompat
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.ForwardingPlayer
import androidx.media3.common.Format
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackException
import androidx.media3.common.PlaybackParameters
import androidx.media3.common.Player
import androidx.media3.common.Timeline
import androidx.media3.common.TrackSelectionParameters
import androidx.media3.common.MimeTypes
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.DecoderReuseEvaluation
import androidx.media3.exoplayer.DefaultRenderersFactory
import com.music36.app.lecture.alac.FabriqueRendus36
import com.music36.app.lecture.platine.PontLecteur
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.analytics.AnalyticsListener
import androidx.media3.exoplayer.mediacodec.MediaCodecSelector
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import androidx.media3.extractor.DefaultExtractorsFactory
import androidx.media3.extractor.ts.AdtsExtractor
import androidx.media3.session.DefaultMediaNotificationProvider
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import com.music36.app.MainActivity
import com.music36.app.Music36App
import com.music36.app.R
import com.music36.app.analyse.volumeEgalise
import com.music36.app.data.EtatReglages
import kotlinx.coroutines.CoroutineExceptionHandler
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.launchIn
import kotlinx.coroutines.flow.onEach
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withTimeoutOrNull
import com.google.common.util.concurrent.Futures
import com.google.common.util.concurrent.ListenableFuture
import com.google.common.util.concurrent.SettableFuture

/**
 * Le service qui détient réellement la lecture.
 *
 * Il survit à l'écran : c'est lui qui porte ExoPlayer et la `MediaSession`, donc la notification,
 * l'écran verrouillé, les boutons du casque et Android Auto. L'interface ne parle jamais
 * directement au lecteur, elle passe par un `MediaController` (voir [Lecteur]).
 */
@UnstableApi
class ServiceLecture : MediaSessionService() {

    /** Celui que l'on commande. ⚠️ Il change à chaque fondu enchaîné : ne jamais en garder une copie. */
    private lateinit var lecteur: ExoPlayer
    private lateinit var enchaineur: Enchaineur
    /** Ce que l'on suit de chaque lecteur : il y en a deux autour d'un fondu enchaîné. */
    private val suivis = HashMap<ExoPlayer, Suivi>()
    /** Change dès que la file change : une copie préparée avant ne vaut plus rien. */
    private var revisionFile = 0
    /** Le titre en cours est entré par un fondu enchaîné : il n'a pas à remonter une seconde fois. */
    private var entreEnFondu = false
    /** Les deux titres du dernier calcul, et ce qu'il a donné. */
    private var paireVue: Pair<String, String>? = null
    private var paireSuivie = false
    private var dureeEntrante = 0L
    private var session: MediaSession? = null
    private val portee = CoroutineScope(
        SupervisorJob() + Dispatchers.Main.immediate +
            CoroutineExceptionHandler { _, erreur -> Log.e(TAG, "Tâche du service interrompue", erreur) }
    )
    private val poignee = Handler(Looper.getMainLooper())

    private lateinit var application36: Music36App
    private var reglages: EtatReglages = EtatReglages()

    /** URI de la piste déjà comptabilisée, pour ne pas compter deux fois la même écoute. */
    private var uriComptee: String? = null
    private var dernierEnregistrement = 0L
    private var echecsSansEcran = 0

    /**
     * La file telle qu'elle a été mémorisée en dernier.
     *
     * Avec plusieurs milliers de titres, reconstruire cette liste toutes les cinq secondes
     * coûterait plus cher que la lecture elle-même. On ne la refait que lorsque la file change.
     */
    private var chronologieMemorisee: androidx.media3.common.Timeline? = null
    private var urisMemorisees: List<String> = emptyList()

    /** Vrai pendant une atténuation commandée (pause ou reprise) : le battement laisse la main. */
    private var fonduManuel = false

    /**
     * Le volume demandé par les fondus, de 0 à 1.
     *
     * ⚠️ Le seul chemin vers `lecteur.volume` : l'égalisation s'y multiplie, et un fondu qui
     * écrirait directement dans le lecteur l'effacerait.
     */
    private var niveau = 1f
        set(valeur) {
            field = valeur
            lecteur.volume = valeur * egalisation
        }

    /** Ce que l'égalisation retire au titre en cours, et la valeur vers laquelle on glisse. */
    private var egalisation = 1f
    private var egalisationVisee = 1f
    private var mesure: Job? = null

    /** La rampe de volume en cours, s'il y en a une, pour pouvoir l'annuler. */
    private var rampeEnCours: Runnable? = null


    override fun onCreate() {
        super.onCreate()
        application36 = application as Music36App
        // ⚠️ Lus, et non supposés : réveillé par un casque, le service naît avant que les réglages ne
        // soient chargés, et la sortie flottante ne se change plus une fois le lecteur construit.
        reglages = runBlocking { withTimeoutOrNull(2_000) { application36.reglages.flux.first() } } ?: reglages

        lecteur = construireLecteur(reglages)
        lecteur.addListener(ecouteur)
        EcouteSon.entendue = suivis.getValue(lecteur).ecoute
        enchaineur = Enchaineur(portee, poignee, fabriqueSources) {
            construireLecteur(reglages).also {
                // La même session audio : l'égaliseur s'applique aux deux sans qu'on le rebranche.
                it.audioSessionId = lecteur.audioSessionId
                regler(it, reglages)
                it.setPreferredAudioDevice(sortieImposee())
            }
        }

        session = MediaSession.Builder(this, LecteurAvecFondu(lecteur))
            .setSessionActivity(intentionDOuverture())
            .setCallback(rappels)
            .build()

        setMediaNotificationProvider(
            DefaultMediaNotificationProvider.Builder(this)
                .setChannelId(CANAL)
                .setChannelName(R.string.nom_application)
                .build()
                .apply { setSmallIcon(R.drawable.ic_note) }
        )

        // Les réglages changent pendant que le service tourne : la vitesse, le saut des silences
        // ou l'égaliseur doivent suivre sans qu'on redémarre la lecture.
        application36.depot.etatReglages
            .onEach { appliquer(it) }
            .launchIn(portee)

        // Le branchement d'un DAC USB doit capter la lecture, même quand une enceinte Bluetooth
        // reste appairée. La surveillance elle-même vit dans l'application.
        application36.sortieMaterielle.sortie
            .onEach { appliquerRoutage() }
            .launchIn(portee)

        application36.platine.pont = pontPlatine
        Telecommande.lecteur = { session?.player }
        ContextCompat.registerReceiver(
            this, sortieRetiree, IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY),
            ContextCompat.RECEIVER_NOT_EXPORTED
        )
    }

    /** ⚠️ Pendant un scratch, ExoPlayer est déjà en pause : casque débranché, c'est à nous d'arrêter le disque. */
    private val sortieRetiree = object : BroadcastReceiver() {
        override fun onReceive(contexte: Context, demande: Intent) {
            if (application36.platine.enMain.value) application36.platine.basculerMoteur(false)
        }
    }

    /**
     * ⚠️ Un fichier illisible arrête le lecteur un instant, le temps de passer au suivant. Rendre le premier
     * plan là, écran éteint, c'est le perdre : depuis Android 12, il ne se redemande pas en arrière-plan, et
     * la musique finissait par s'arrêter toute seule.
     */
    override fun onUpdateNotification(session: MediaSession, startInForegroundRequired: Boolean) {
        if (::lecteur.isInitialized && lecteur.playerError != null && lecteur.playWhenReady) return
        super.onUpdateNotification(session, startInForegroundRequired)
    }

    /** Vrai le temps d'un déplacement voulu par la platine : il ne doit pas la faire lâcher prise. */
    private var platineDeplace = false

    /** Le lecteur tourne sans bruit, le temps de se caler sur la platine. */
    private var muetPourLaPlatine = false

    /** Ce que l'on prête au disque pris à la main. */
    private val pontPlatine = object : PontLecteur {
        override fun prendre(): PontLecteur.Prise? {
            val uri = lecteur.currentMediaItem?.mediaId ?: return null
            if (lecteur.playbackState == Player.STATE_IDLE || lecteur.playbackState == Player.STATE_ENDED) return null
            val jouait = lecteur.playWhenReady
            taireLeSortant()
            rampeEnCours?.let { poignee.removeCallbacks(it) }
            rampeEnCours = null
            fonduManuel = false
            val position = lecteur.currentPosition
            muetPourLaPlatine = false
            // Net, sans le fondu de pause : une main sur un disque l'arrête d'un coup.
            lecteur.playWhenReady = false
            niveau = 1f
            return PontLecteur.Prise(
                uri, position, lecteur.duration, jouait, lecteur.playbackParameters.speed,
                lecteur.playbackParameters.pitch, lecteur.volume,
                if (reglages.egaliseurActif) lecteur.audioSessionId else 0, sortieImposee()
            )
        }

        override fun reprendre(position: Long, jouer: Boolean) {
            val duree = lecteur.duration
            val fin = if (duree == C.TIME_UNSET) Long.MAX_VALUE else (duree - 200).coerceAtLeast(0)
            platineDeplace = true
            lecteur.seekTo(position.coerceIn(0, fin))
            platineDeplace = false
            rampeEnCours?.let { poignee.removeCallbacks(it) }
            rampeEnCours = null
            muetPourLaPlatine = jouer
            // ⚠️ `fonduManuel` : sans lui, le battement remettrait le niveau à 1 pendant le calage.
            fonduManuel = jouer
            niveau = if (jouer) 0f else 1f
            if (jouer) lecteur.play()
        }

        override fun monter() {
            if (!muetPourLaPlatine) return
            muetPourLaPlatine = false
            fondre(vers = 1f, duree = 50) {}
        }

        override fun relancer() {
            monter()
            lecteur.play()
        }

        override fun entendu(): Long? = lecteur.currentPosition.takeIf { lecteur.isPlaying }
    }

    /**
     * Ce que la session accepte des contrôleurs.
     *
     * Sans ce rappel, media3 refuse toute file venue d'un contrôleur qui n'envoie que des
     * identifiants — Android Auto, l'assistant vocal, une montre. L'identifiant est ici l'URI du
     * document, il suffit donc de le remettre en place pour que le morceau soit jouable.
     */
    private val rappels = object : MediaSession.Callback {

        /**
         * ⚠️ **Ce qui lève la limite de taille de la file.**
         *
         * media3 republie la file entière vers la session du système à chaque changement, sans
         * jamais la tronquer, et c'est le contrôleur de notification qui décide si elle l'est :
         * `MediaSessionLegacyStub.isQueueEnabled()` ne regarde que `COMMAND_GET_TIMELINE`. Avec
         * des milliers de titres, cette republication dépasse de très loin ce qu'une transaction
         * accepte et la commande se perd en silence.
         *
         * On retire donc cette commande **à ce seul contrôleur**. L'écran verrouillé, la
         * notification et les boutons du casque continuent de fonctionner : ils lisent le morceau
         * en cours, pas la liste. Notre propre contrôleur, lui, garde la file complète.
         */
        override fun onConnect(
            session: MediaSession,
            controleur: MediaSession.ControllerInfo
        ): MediaSession.ConnectionResult {
            if (!accesALaLecture(controleur.uid)) {
                Log.w(TAG, "Connexion refusée : ${controleur.packageName} (${controleur.uid})")
                return MediaSession.ConnectionResult.reject()
            }
            val commandes = MediaSession.ConnectionResult.DEFAULT_PLAYER_COMMANDS
            if (!session.isMediaNotificationController(controleur)) {
                return MediaSession.ConnectionResult.accept(
                    MediaSession.ConnectionResult.DEFAULT_SESSION_COMMANDS,
                    commandes
                )
            }
            return MediaSession.ConnectionResult.accept(
                MediaSession.ConnectionResult.DEFAULT_SESSION_COMMANDS,
                commandes.buildUpon().remove(Player.COMMAND_GET_TIMELINE).build()
            )
        }
        override fun onAddMediaItems(
            session: MediaSession,
            controleur: MediaSession.ControllerInfo,
            elements: MutableList<MediaItem>
        ): ListenableFuture<MutableList<MediaItem>> {
            return Futures.immediateFuture(resoudre(elements).toMutableList())
        }

        /**
         * « Lecture » au casque ou dans la voiture, application morte : la file d'hier reprend où elle en était.
         *
         * ⚠️ Sans ce rappel, rien ne jouait, la file mémorisée s'effaçait, et Android annonçait que
         * l'application ne répondait plus. Voir aussi [BoutonDuCasque], qui ne réveille rien pour rien.
         */
        override fun onPlaybackResumption(
            session: MediaSession, controleur: MediaSession.ControllerInfo
        ): ListenableFuture<MediaSession.MediaItemsWithStartPosition> {
            val futur = SettableFuture.create<MediaSession.MediaItemsWithStartPosition>()
            portee.launch {
                runCatching { application36.fileDHier() }
                    .onSuccess { (file, rang, position) ->
                        // Oubliée, la musique s'arrêtait en fin de file, et le choix mémorisé s'effaçait.
                        lecteur.repeatMode = application36.reglages.flux.first().repetitionMemorisee
                        // Réveillé par « suivant » ou « précédent », sur le widget.
                        val voulu = (rang + Telecommande.saut).coerceIn(0, maxOf(file.lastIndex, 0))
                        Telecommande.saut = 0
                        futur.set(MediaSession.MediaItemsWithStartPosition(
                            file.map(::elementDe), voulu, if (voulu == rang) position else 0
                        ))
                    }
                    .onFailure(futur::setException)
            }
            return futur
        }
    }

    /**
     * Choisit la sortie du lecteur.
     *
     * `setPreferredAudioDevice(null)` rend la main au routage automatique d'Android ; un
     * périphérique explicite l'emporte. On ne force que l'USB : détourner un casque filaire ou le
     * Bluetooth du routage système n'apporterait rien et casserait les usages (appel entrant,
     * navigation vocale).
     */
    private fun appliquerRoutage() {
        if (!::enchaineur.isInitialized) return
        val usb = sortieImposee()
        tousLesLecteurs().forEach { l ->
            runCatching { l.setPreferredAudioDevice(usb) }
                .onFailure { Log.w(TAG, "Routage audio refusé", it) }
        }
    }

    private fun sortieImposee(): android.media.AudioDeviceInfo? {
        val surveillance = application36.sortieMaterielle
        return surveillance.peripheriqueActif
            ?.takeIf { reglages.routageUsb && surveillance.sortie.value?.estUsb == true }
    }

    private fun tousLesLecteurs(): List<ExoPlayer> =
        listOfNotNull(lecteur, enchaineur.sortant, enchaineur.reserve)

    /**
     * Construit ExoPlayer avec la chaîne audio la plus fidèle possible.
     *
     * - sortie flottante : évite la troncature à 16 bits quand la source est en 24 ou 32 bits ;
     * - `setEnableAudioTrackPlaybackParams` : le changement de vitesse est confié au matériel,
     *   sans rééchantillonnage logiciel supplémentaire ;
     * - `setEnableDecoderFallback` : si le décodeur matériel refuse un fichier exotique, on
     *   retombe sur le décodeur logiciel au lieu d'échouer.
     */
    private fun construireLecteur(reglages: EtatReglages): ExoPlayer {
        // ⚠️ `FabriqueRendus36` et non `DefaultRenderersFactory` : c'est elle qui ajoute le
        // décodeur ALAC embarqué (voir `lecture/alac/`).
        val ecoute = Ecoute()
        val fabrique = FabriqueRendus36(this, ecoute)
            .setMediaCodecSelector(selecteurDecodeurs)
            .setEnableAudioFloatOutput(reglages.sortieEn32Bits)
            .setEnableAudioTrackPlaybackParams(true)
            .setEnableDecoderFallback(true)
            .setExtensionRendererMode(DefaultRenderersFactory.EXTENSION_RENDERER_MODE_OFF)

        return ExoPlayer.Builder(this, fabrique)
            .setMediaSourceFactory(fabriqueSources)
            .setAudioAttributes(attributs, /* handleAudioFocus = */ true)
            .setHandleAudioBecomingNoisy(true)
            .setWakeMode(C.WAKE_MODE_LOCAL)
            .setSkipSilenceEnabled(reglages.sauterSilences)
            .build()
            .also { neuf ->
                suivis[neuf] = Suivi(neuf, ecoute).also(neuf::addAnalyticsListener)
            }
    }

    private val attributs = AudioAttributes.Builder()
        .setUsage(C.USAGE_MEDIA)
        .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
        .build()

    private val fabriqueSources by lazy {
        // Recherche autorisée dans les flux à débit constant sans index (MP3 et AAC bruts) :
        // sans cela, la barre de progression de ces fichiers refuse de bouger.
        val extracteurs = DefaultExtractorsFactory()
            .setConstantBitrateSeekingEnabled(true)
            .setAdtsExtractorFlags(AdtsExtractor.FLAG_ENABLE_CONSTANT_BITRATE_SEEKING)
        DefaultMediaSourceFactory(this, extracteurs)
    }

    /**
     * Choix des décodeurs.
     *
     * Pour l'**ALAC**, les décodeurs logiciels passent devant : quelques décodeurs de
     * constructeurs acceptent le format puis ne rendent que du silence, alors que le décodeur
     * logiciel d'Android, lui, fait le travail. Pour tout le reste, l'ordre par défaut est le bon
     * — il privilégie le matériel, donc la batterie.
     */
    private val selecteurDecodeurs = MediaCodecSelector { mime, securise, tunnel ->
        val decodeurs = MediaCodecSelector.DEFAULT.getDecoderInfos(mime, securise, tunnel)
        if (mime == MimeTypes.AUDIO_ALAC) {
            decodeurs.sortedBy { if (it.softwareOnly) 0 else 1 }
        } else {
            decodeurs
        }
    }

    /** Ce que la notification ouvre quand on la touche : l'application. */
    private fun intentionDOuverture(): PendingIntent = PendingIntent.getActivity(
        this, 0,
        Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
        PendingIntent.FLAG_IMMUTABLE
    )

    private fun appliquer(nouveaux: EtatReglages) {
        val egaliserAChange = nouveaux.volumeEgalise != reglages.volumeEgalise
        reglages = nouveaux
        if (egaliserAChange) egaliser(nouveauTitre = false)
        EcouteSon.garder(nouveaux.vueLecteur >= 0)
        paireVue = null
        if (nouveaux.enchainementMs == 0) {
            enchaineur.congedier()
            suivis.keys.retainAll(tousLesLecteurs().toSet())
        }
        tousLesLecteurs().forEach { regler(it, nouveaux) }
        application36.egaliseur.attacher(lecteur.audioSessionId, nouveaux)
        appliquerRoutage()
    }

    /** Ce qui vaut pour chaque lecteur, y compris celui qui attend son tour. */
    private fun regler(lecteur: ExoPlayer, nouveaux: EtatReglages) {
        lecteur.skipSilenceEnabled = nouveaux.sauterSilences
        lecteur.playbackParameters = PlaybackParameters(
            nouveaux.vitesse,
            (if (nouveaux.tonaliteSuitVitesse) nouveaux.vitesse else 1f) *
                hauteurDe(nouveaux.tonalite)
        )
        val animee = nouveaux.vueLecteur >= 0
        // Le déchargement vers le DSP est incompatible avec les effets audio : l'égaliseur, quand
        // il est allumé, l'emporte. ⚠️ Et avec les animations : décodé hors de l'application, le son
        // ne passe plus par elle, et l'image restait immobile. ⚠️ Et avec le fondu enchaîné : le DSP
        // ne joue qu'un flux à la fois.
        val mode = if (nouveaux.dechargementAudio && !nouveaux.egaliseurActif &&
            nouveaux.tonalite == 0f && !animee && nouveaux.enchainementMs == 0
        ) {
            TrackSelectionParameters.AudioOffloadPreferences.AUDIO_OFFLOAD_MODE_ENABLED
        } else {
            TrackSelectionParameters.AudioOffloadPreferences.AUDIO_OFFLOAD_MODE_DISABLED
        }
        lecteur.trackSelectionParameters = lecteur.trackSelectionParameters.buildUpon()
            .setAudioOffloadPreferences(
                TrackSelectionParameters.AudioOffloadPreferences.Builder()
                    .setAudioOffloadMode(mode)
                    .setIsGaplessSupportRequired(true)
                    .build()
            )
            .build()
    }

    private val ecouteur = object : Player.Listener {
        override fun onMediaItemTransition(mediaItem: MediaItem?, raison: Int) {
            entreEnFondu = false
            application36.platine.abandonner()
            // Un autre titre est choisi en plein fondu enchaîné : l'ancien n'a plus rien à dire.
            if (taireLeSortant()) niveau = 1f
            if (reglages.fonduMs > 0 && !fonduManuel) niveau = 0f
            nouveauTitre(mediaItem)
        }

        override fun onTimelineChanged(chronologie: Timeline, raison: Int) {
            if (raison == Player.TIMELINE_CHANGE_REASON_PLAYLIST_CHANGED) revisionFile++
        }

        override fun onPositionDiscontinuity(
            avant: Player.PositionInfo, apres: Player.PositionInfo, raison: Int
        ) {
            if (raison == Player.DISCONTINUITY_REASON_SEEK && !platineDeplace) application36.platine.abandonner()
            // Se déplacer dans le titre qui entre : on l'entend seul, tout de suite.
            if (raison == Player.DISCONTINUITY_REASON_SEEK && taireLeSortant()) {
                fondre(vers = 1f, duree = RETOUR_AU_PLEIN) {}
            }
        }

        override fun onPlayWhenReadyChanged(enMarche: Boolean, raison: Int) {
            annoncerAuWidget()
            if (enMarche) return
            // Le titre s'arrête à sa fin parce qu'un fondu enchaîné devait prendre la suite. S'il n'a
            // pas pu — fichier trop lent à s'ouvrir —, on passe au suivant comme d'habitude.
            if (raison == Player.PLAY_WHEN_READY_CHANGE_REASON_END_OF_MEDIA_ITEM) {
                Log.w(TAG, "Fondu enchaîné manqué : on enchaîne simplement")
                lecteur.seekToNextMediaItem()
                lecteur.play()
                return
            }
            revenirAuPlein()
        }

        /** Un appel, une autre application : les deux lecteurs doivent se taire, pas un seul. */
        override fun onPlaybackSuppressionReasonChanged(raison: Int) {
            if (raison != Player.PLAYBACK_SUPPRESSION_REASON_NONE) revenirAuPlein()
        }

        private fun revenirAuPlein() {
            if (taireLeSortant() && !fonduManuel) niveau = 1f
        }

        override fun onTracksChanged(pistes: androidx.media3.common.Tracks) {
            ParolesEtiquetees.relever(lecteur.currentMediaItem?.mediaId, pistes)
        }

        /**
         * ⚠️ Passer un fichier illisible est le travail de [Lecteur]. Réveillé par un casque, aucun écran ne l'a
         * créé : le premier titre abîmé arrêtait la musique, et la notification restait figée dessus.
         */
        override fun onPlayerError(erreur: PlaybackException) {
            if (application36.lecteurOuvert) return
            if (actionApresEchec(++echecsSansEcran, lecteur.hasNextMediaItem()) == ActionEchec.SAUTER) {
                lecteur.seekToNextMediaItem()
                lecteur.prepare()
                lecteur.play()
            } else lecteur.pause()
        }

        override fun onIsPlayingChanged(enLecture: Boolean) {
            if (enLecture) {
                echecsSansEcran = 0
                poignee.removeCallbacks(battement)
                poignee.post(battement)
            } else {
                // La position d'une émission se garde aussi à la pause, pas seulement de temps en temps.
                uriComptee?.takeIf { it == lecteur.currentMediaItem?.mediaId && estLongue() }
                    ?.let { application36.depot.memoriserReprise(it, lecteur.currentPosition) }
            }
            // Dix scratchs d'affilée ne sont pas dix pauses.
            if (!application36.platine.enMain.value) enregistrerSession()
        }

        override fun onPlaybackStateChanged(etat: Int) {
            if (etat == Player.STATE_IDLE) revenirAuPlein()
            if (etat == Player.STATE_ENDED) {
                enregistrerSession()
                annoncerAuWidget()
            }
        }
    }

    /** ⚠️ Un scratch met le lecteur en pause dix fois par minute : le widget, lui, montre une musique qui joue. */
    private fun annoncerAuWidget() {
        if (!application36.platine.enMain.value) WidgetLecture.suivre(application36, WidgetLecture.etatDe(lecteur))
    }

    /** Ce qu'il y a à faire à chaque titre, qu'il arrive seul ou en fondu enchaîné. */
    private fun nouveauTitre(element: MediaItem?) {
        uriComptee = null
        paireVue = null
        // Le passage à répéter appartient au morceau où il a été posé.
        if (application36.boucle.value?.uri != element?.mediaId) application36.boucle.value = null
        egaliser(nouveauTitre = true)
        enregistrerSession()
        annoncerAuWidget()
    }

    // ------------------------------------------------------------------ fondu enchaîné

    /**
     * Combien de temps le titre en cours et le suivant vont se recouvrir ; zéro s'ils ne se mêlent pas.
     */
    private fun enchainementPrevu(): Long {
        val demandee = reglages.enchainementMs.toLong()
        if (demandee == 0L || lecteur.duration == C.TIME_UNSET) return 0
        if (application36.boucle.value != null || application36.finsEntieres.value.isNotEmpty()) return 0
        // L'aléatoire de l'application réordonne la file ; celui d'ExoPlayer ne sert qu'aux
        // contrôleurs extérieurs, et sa permutation ne se recopie pas d'un lecteur à l'autre.
        if (lecteur.shuffleModeEnabled || lecteur.repeatMode == Player.REPEAT_MODE_ONE) return 0
        val suivant = lecteur.nextMediaItemIndex
        if (suivant == C.INDEX_UNSET || suivant == lecteur.currentMediaItemIndex) return 0

        val paire = (lecteur.currentMediaItem?.mediaId ?: return 0) to lecteur.getMediaItemAt(suivant).mediaId
        if (paire != paireVue) {
            // Une fois par titre : chercher deux pistes parmi des milliers dix fois par seconde, non.
            paireVue = paire
            val pistes = application36.depot.pistes.value
            val avant = pistes.firstOrNull { it.uri == paire.first }
            val apres = pistes.firstOrNull { it.uri == paire.second }
            dureeEntrante = apres?.duree ?: 0
            paireSuivie = avant != null && apres != null && seSuiventSurLAlbum(avant, apres)
        }
        if (paireSuivie && reglages.enchainementHorsAlbum) return 0
        return dureeEnchainement(
            demandee, lecteur.duration, dureeEntrante, lecteur.playbackParameters.speed
        )
    }

    /** Prépare le titre suivant à l'approche de la fin, puis lui passe la main. */
    private fun suivreLEnchainement() {
        if (enchaineur.sortant != null) return
        val prevu = enchainementPrevu()
        val reste = resteAEcouter(
            lecteur.duration, lecteur.currentPosition, lecteur.playbackParameters.speed
        ) ?: return
        if (prevu == 0L) {
            if (lecteur.pauseAtEndOfMediaItems) lecteur.pauseAtEndOfMediaItems = false
            enchaineur.oublier()
            return
        }
        // ⚠️ Le lecteur ouvre le titre suivant plusieurs secondes d'avance. Il faut lui dire de s'arrêter
        // à la fin **avant** cela : le lui dire après l'oblige à tout reprendre, et le son saute.
        if (!lecteur.pauseAtEndOfMediaItems) {
            if (reste < prevu + AVANCE_ARRET) return
            lecteur.pauseAtEndOfMediaItems = true
        }
        if (reste > prevu + AVANCE_PREPARATION) return
        enchaineur.preparer(lecteur, revisionFile)
        if (reste > prevu) return
        // Trop tard pour un vrai recouvrement : la fin du titre passera simplement au suivant.
        if (reste < ENCHAINEMENT_MINIMAL / 2) return
        enchaineur.prete(lecteur, revisionFile)?.let { passerLeRelais(it, reste) }
    }

    /**
     * Coupe court à un fondu enchaîné. Rend vrai s'il y en avait un.
     *
     * ⚠️ Avant le milieu, l'image suit encore l'ancien : sans ce rappel, elle resterait plate jusqu'au
     * titre d'après.
     */
    private fun taireLeSortant(): Boolean = enchaineur.lacher().also { interrompu ->
        if (interrompu) EcouteSon.entendue = suivis.getValue(lecteur).ecoute
    }

    private fun passerLeRelais(neuf: ExoPlayer, duree: Long) {
        val ancien = lecteur
        rampeEnCours?.let { poignee.removeCallbacks(it) }
        rampeEnCours = null
        fonduManuel = false

        ancien.removeListener(ecouteur)
        // ⚠️ Dans cet ordre : si le neuf demandait la parole pendant que l'ancien la tient, Android
        // la retirerait à l'ancien, qui se mettrait en pause au lieu de s'éteindre.
        ancien.setAudioAttributes(attributs, /* handleAudioFocus = */ false)
        neuf.setAudioAttributes(attributs, /* handleAudioFocus = */ true)
        neuf.repeatMode = ancien.repeatMode

        lecteur = neuf
        egalisation = 1f
        niveau = 0f
        neuf.addListener(ecouteur)
        neuf.play()
        session?.player = LecteurAvecFondu(neuf)

        entreEnFondu = true
        revisionFile++
        suivis.getValue(neuf).publier()
        ParolesEtiquetees.relever(neuf.currentMediaItem?.mediaId, neuf.currentTracks)
        nouveauTitre(neuf.currentMediaItem)
        Log.i(TAG, "Fondu enchaîné de $duree ms")
        enchaineur.croiser(
            ancien, duree,
            surAvancement = { niveau = niveauEntrant(it) },
            // L'image suit celui des deux qu'on entend le mieux.
            auMilieu = { EcouteSon.entendue = suivis.getValue(neuf).ecoute },
            aLaFin = { niveau = 1f }
        )
    }

    /**
     * Ce que l'on apprend d'un lecteur : son décodeur, son format, et de quoi l'écouter.
     *
     * ⚠️ Celui qui attend son tour a déjà tout annoncé quand il prend la main. On le retient donc, pour
     * ne l'afficher qu'à ce moment-là : avant, l'écran décrirait le titre suivant.
     */
    private inner class Suivi(private val sien: ExoPlayer, val ecoute: Ecoute) : AnalyticsListener {
        private var decodeur: String? = null
        private var format: Format? = null
        private var source: String? = null
        private val enScene get() = sien === lecteur

        fun publier() {
            SortieAudio.decrireDecodeur(decodeur)
            format?.let { SortieAudio.decrire(it, reglages.sortieEn32Bits) }
            SortieAudio.decrireSource(source)
        }

        override fun onAudioSessionIdChanged(eventTime: AnalyticsListener.EventTime, session: Int) {
            if (enScene) application36.egaliseur.attacher(session, reglages)
        }

        override fun onAudioDecoderInitialized(
            eventTime: AnalyticsListener.EventTime,
            nomDecodeur: String,
            instantInitialisation: Long,
            dureeInitialisation: Long
        ) {
            Log.i(TAG, "Décodeur audio : $nomDecodeur")
            decodeur = nomDecodeur
            if (enScene) SortieAudio.decrireDecodeur(nomDecodeur)
        }

        override fun onAudioInputFormatChanged(
            eventTime: AnalyticsListener.EventTime,
            format: Format,
            evaluation: DecoderReuseEvaluation?
        ) {
            this.format = format
            source = titreDe(eventTime)
            if (!enScene) return
            SortieAudio.decrire(format, reglages.sortieEn32Bits)
            SortieAudio.decrireSource(source)
        }

        /** Le moment où le son commence réellement à sortir : c'est celui qui ne ment pas. */
        override fun onAudioPositionAdvancing(
            eventTime: AnalyticsListener.EventTime,
            instantDebutLecture: Long
        ) {
            if (enScene) SortieAudio.decrireSource(titreDe(eventTime))
        }
    }

    /**
     * Le titre de la fenêtre à laquelle se rapporte un événement de la chaîne audio.
     *
     * L'interface lit l'état du `MediaController` ; ceci lit celui du lecteur. Quand les deux
     * affichages diffèrent, on sait enfin lequel des deux a décroché.
     */
    private fun titreDe(evenement: AnalyticsListener.EventTime): String? {
        val chronologie = evenement.timeline
        if (chronologie.isEmpty || evenement.windowIndex >= chronologie.windowCount) return null
        val fenetre = chronologie.getWindow(evenement.windowIndex, Timeline.Window())
        return fenetre.mediaItem.mediaMetadata.title?.toString()
            ?: fenetre.mediaItem.mediaId.substringAfterLast('/').ifBlank { null }
    }

    /**
     * Le battement qui suit la lecture : fondu, position de reprise et comptage d'écoute.
     *
     * Le fondu simple — le morceau se lève et s'éteint sur [EtatReglages.fonduMs] — se fait ici, avec
     * un seul lecteur. Le fondu enchaîné, lui, passe par [Enchaineur].
     */
    private val battement = object : Runnable {
        override fun run() {
            // En pause, rien à suivre : [ecouteur] le relance à la reprise.
            if (!lecteur.isPlaying) return
            // ⚠️ Pas de relais pendant une pause en fondu : il annulerait la rampe, et la pause avec elle.
            if (!fonduManuel) suivreLEnchainement()
            if (!fonduManuel && enchaineur.sortant == null) appliquerFondu()
            glisserVersLEgalisation()
            comptabiliser()
            // ⚠️ Un relais, dans ce tour-ci, a pu le relancer déjà : jamais deux battements à la fois.
            poignee.removeCallbacks(this)
            poignee.postDelayed(this, prochainBattement())
        }
    }

    /**
     * Ramène la lecture au début du passage à répéter, et dit quand revenir voir.
     *
     * ⚠️ À l'approche de la fin, le battement suivant est calé **sur** la fin : à cent
     * millisecondes près, une boucle posée sur un temps fort boiterait à chaque tour.
     */
    private fun prochainBattement(): Long {
        val boucle = application36.boucle.value
        val attente = attenteAvantRetour(
            boucle, lecteur.currentMediaItem?.mediaId,
            lecteur.currentPosition, lecteur.playbackParameters.speed
        ) ?: return 100
        if (attente > 0) return attente.coerceAtMost(100)
        lecteur.seekTo(boucle!!.debut)
        return 100
    }

    /**
     * Met le titre en cours au niveau commun, et prépare le suivant.
     *
     * Le titre suivant est mesuré pendant que l'autre joue : à l'enchaînement, le bon volume est
     * déjà connu. Pour le tout premier, la mesure prend une à deux secondes et le volume glisse.
     */
    private fun egaliser(nouveauTitre: Boolean) {
        mesure?.cancel()
        if (!reglages.volumeEgalise) {
            egalisationVisee = 1f
            if (nouveauTitre) poserLEgalisation()
            return
        }
        val pistes = listOf(lecteur.currentMediaItemIndex, lecteur.nextMediaItemIndex)
            .filter { it in 0 until lecteur.mediaItemCount }
            .map { lecteur.getMediaItemAt(it).mediaId }
            .mapNotNull { uri -> application36.depot.pistes.value.firstOrNull { it.uri == uri } }
        val courante = pistes.firstOrNull()?.takeIf { it.uri == lecteur.currentMediaItem?.mediaId }
        val connue = courante?.let { application36.cartes.enMemoire(it) }
        egalisationVisee = connue?.let { volumeEgalise(it.lufs) } ?: 1f
        if (nouveauTitre && connue != null) poserLEgalisation()
        mesure = portee.launch {
            if (courante != null && connue == null) {
                egalisationVisee = application36.cartes.obtenir(courante)
                    ?.let { volumeEgalise(it.lufs) } ?: 1f
            }
            pistes.drop(1).forEach { application36.cartes.obtenir(it) }
        }
    }

    private fun poserLEgalisation() {
        egalisation = egalisationVisee
        niveau = niveau
    }

    /** Une demi-seconde environ : assez lent pour ne pas s'entendre comme une coupure. */
    private fun glisserVersLEgalisation() {
        val ecart = egalisationVisee - egalisation
        if (ecart == 0f) return
        egalisation = if (kotlin.math.abs(ecart) < 0.02f) egalisationVisee
        else egalisation + ecart * 0.35f
        niveau = niveau
    }

    private fun appliquerFondu() {
        val fondu = reglages.fonduMs
        if (fondu <= 0) {
            if (niveau != 1f) niveau = 1f
            return
        }
        val position = lecteur.currentPosition
        val duree = lecteur.duration
        val restant = if (duree == C.TIME_UNSET) Long.MAX_VALUE else duree - position
        val volume = when {
            position < fondu && !entreEnFondu -> position.toFloat() / fondu
            // Le fondu enchaîné se charge de la fin : l'éteindre ici aussi le ferait passer deux fois.
            restant < fondu && lecteur.hasNextMediaItem() && !lecteur.pauseAtEndOfMediaItems -> restant.toFloat() / fondu
            else -> 1f
        }.coerceIn(0f, 1f)
        if (kotlin.math.abs(niveau - volume) > 0.01f) niveau = volume
    }

    private fun comptabiliser() {
        val uri = lecteur.currentMediaItem?.mediaId ?: return
        val position = lecteur.currentPosition

        if (uri != uriComptee && position > SEUIL_ECOUTE) {
            uriComptee = uri
            application36.depot.compterUneLecture(uri, if (estLongue()) position else 0)
        }

        val maintenant = System.currentTimeMillis()
        if (maintenant - dernierEnregistrement > INTERVALLE_ENREGISTREMENT) {
            dernierEnregistrement = maintenant
            enregistrerSession()
            if (estLongue()) application36.depot.memoriserReprise(uri, position)
        }
    }

    private fun estLongue() = reglages.memoriserPositionLongues &&
        lecteur.duration != C.TIME_UNSET && lecteur.duration > SEUIL_LONGUE

    /** Mémorise la file en cours, pour la retrouver au prochain démarrage. */
    private fun enregistrerSession() {
        if (!::lecteur.isInitialized) return
        // ⚠️ Réveillé par le Bluetooth ou un casque, le service n'a encore rien joué : son vide n'est pas un
        // choix, et il effaçait la file mémorisée. Une file vidée exprès, elle, avait eu des titres.
        if (lecteur.mediaItemCount == 0 && urisMemorisees.isEmpty()) return
        val chronologie = lecteur.currentTimeline
        if (chronologie !== chronologieMemorisee) {
            chronologieMemorisee = chronologie
            urisMemorisees = (0 until lecteur.mediaItemCount)
                .map { lecteur.getMediaItemAt(it).mediaId }
        }
        val uris = urisMemorisees
        application36.depot.memoriserSession(
            uris = uris,
            index = lecteur.currentMediaItemIndex,
            position = lecteur.currentPosition,
            aleatoire = lecteur.shuffleModeEnabled,
            repetition = lecteur.repeatMode
        )
    }

    /**
     * Enveloppe qui adoucit la pause et la reprise.
     *
     * Toutes les commandes — notification, écran verrouillé, casque, interface — passent par ce
     * `ForwardingPlayer`, donc le fondu s'applique d'où qu'elles viennent. Le lecteur enveloppé
     * est appelé par sa référence directe : Kotlin interdit `super` depuis une lambda, et c'est
     * bien depuis la fin de l'atténuation qu'il faut couper.
     */
    private inner class LecteurAvecFondu(private val interne: ExoPlayer) : ForwardingPlayer(interne) {

        override fun pause() {
            if (application36.platine.enMain.value) return application36.platine.basculerMoteur(false)
            // L'ancien se tait d'abord : on ne met pas en pause deux titres à la fois.
            val enPleinFondu = taireLeSortant()
            if (!fonduActif()) {
                interne.pause()
                if (enPleinFondu) niveau = 1f
                return
            }
            fondre(vers = 0f) {
                interne.pause()
                niveau = 1f
            }
        }

        override fun play() {
            if (application36.platine.enMain.value) return application36.platine.basculerMoteur(true)
            // Déjà en marche, en plein fondu enchaîné : le volume est à lui.
            if (!fonduActif() || (enchaineur.sortant != null && interne.playWhenReady)) {
                interne.play()
                return
            }
            niveau = 0f
            interne.play()
            fondre(vers = 1f) {}
        }

        override fun setPlayWhenReady(playWhenReady: Boolean) {
            if (playWhenReady) play() else pause()
        }

        private fun fonduActif() = reglages.fonduMs > 0 && reglages.fonduPause
    }

    /** Rampe de volume linéaire, par pas de 40 ms, puis [fin]. */
    private fun fondre(
        vers: Float, duree: Long = reglages.fonduMs.coerceAtMost(3_000).toLong(), fin: () -> Unit
    ) {
        // ⚠️ On annule la rampe précédente. Deux atténuations qui se chevauchent — une pause
        // suivie aussitôt d'une reprise — écrivaient toutes deux dans le volume, et celle qui
        // finissait la dernière imposait sa conclusion : le lecteur restait muet, ou se mettait
        // en pause tout seul. Le défaut survivait au changement de morceau, le volume étant une
        // propriété du lecteur et non de la piste.
        rampeEnCours?.let { poignee.removeCallbacks(it) }
        fonduManuel = true
        val depart = niveau
        val debut = android.os.SystemClock.elapsedRealtime()
        val pas = object : Runnable {
            override fun run() {
                val avancement = ((android.os.SystemClock.elapsedRealtime() - debut).toFloat() /
                    duree).coerceIn(0f, 1f)
                niveau = depart + (vers - depart) * avancement
                if (avancement < 1f) {
                    poignee.postDelayed(this, 40)
                } else {
                    rampeEnCours = null
                    fonduManuel = false
                    fin()
                }
            }
        }
        rampeEnCours = pas
        poignee.post(pas)
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? = session

    /**
     * L'application est balayée des applications récentes.
     *
     * On ne coupe la lecture que si elle est déjà à l'arrêt : sinon, poser le téléphone et fermer
     * la liste des tâches arrêterait la musique, ce que personne n'attend d'un lecteur.
     */
    override fun onTaskRemoved(rootIntent: Intent?) {
        if (!lecteur.playWhenReady || lecteur.mediaItemCount == 0) {
            stopSelf()
        }
        super.onTaskRemoved(rootIntent)
    }

    override fun onDestroy() {
        unregisterReceiver(sortieRetiree)
        application36.platine.pont = null
        Telecommande.lecteur = null
        WidgetLecture.suivre(application36, WidgetLecture.etatDe(lecteur)?.copy(enLecture = false))
        application36.platine.abandonner()
        poignee.removeCallbacks(battement)
        rampeEnCours?.let { poignee.removeCallbacks(it) }
        enregistrerSession()
        portee.cancel()
        application36.egaliseur.detacher()
        EcouteSon.garder(false)
        enchaineur.liberer()
        session?.run {
            player.release()
            release()
        }
        session = null
        SortieAudio.effacer()
        super.onDestroy()
    }

    private companion object {
        const val TAG = "36Music/Service"
        const val CANAL = "36music_lecture"

        /** Ouvrir un gros FLAC sur une carte SD lente prend du temps : on s'y met tôt. */
        const val AVANCE_PREPARATION = 15_000L

        /** Plus que l'avance que prend le lecteur sur l'oreille, six secondes au pire. */
        const val AVANCE_ARRET = 10_000L

        /** Se déplacer en plein fondu enchaîné ramène au plein volume, sans à-coup. */
        const val RETOUR_AU_PLEIN = 150L

        /** Au-delà de quinze secondes, on considère que le morceau a été écouté. */
        const val SEUIL_ECOUTE = 15_000L

        /** Les pistes de plus de dix minutes gardent leur position de reprise. */
        const val SEUIL_LONGUE = 10 * 60_000L

        /**
         * Intervalle entre deux sauvegardes de la session.
         *
         * Les réglages vivent dans un `DataStore`, réécrit en entier à chaque modification :
         * avec une file de plusieurs milliers d'URI, une sauvegarde toutes les cinq secondes
         * serait une écriture disque permanente pour une poignée de secondes de précision.
         */
        const val INTERVALLE_ENREGISTREMENT = 30_000L
    }
}

/**
 * Rend jouables les éléments reçus d'un contrôleur.
 *
 * Un contrôleur extérieur — Android Auto, l'assistant, une montre — n'envoie qu'un identifiant.
 * Ici l'identifiant **est** l'URI du document : le remettre en place suffit. Les éléments qui
 * n'ont ni URI ni identifiant sont écartés, faute de quoi la session refuserait toute la file
 * pour un seul élément vide.
 */
@UnstableApi
fun resoudre(elements: List<MediaItem>): List<MediaItem> = elements.mapNotNull { element ->
    when {
        element.localConfiguration != null -> element
        element.mediaId.isNotBlank() -> element.buildUpon().setUri(element.mediaId).build()
        else -> null
    }
}
