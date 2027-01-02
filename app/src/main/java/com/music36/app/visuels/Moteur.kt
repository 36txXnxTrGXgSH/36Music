package com.music36.app.visuels

import android.app.ActivityManager
import android.content.Context
import android.graphics.Bitmap
import android.opengl.GLES30.*
import com.music36.app.analyse.CarteMorceau
import com.music36.app.analyse.Moment
import com.music36.app.data.Mots
import com.music36.app.data.Particules
import com.music36.app.data.ProfondeurMots
import com.music36.app.data.QuandMots
import com.music36.app.visuels.plateforme.Plateforme
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.roundToInt
import kotlin.math.sin

/** Ce que l'écran dit au moteur. Écrit par le fil de l'écran, lu par celui d'OpenGL. */
class Entree {
    @Volatile var demande: Demande = Demande.Automatique
    @Volatile var enLecture = false
    @Volatile var position = 0.0
    @Volatile var duree = 0.0
    @Volatile var carte: CarteMorceau? = null
    @Volatile var titre = ""
    @Volatile var artiste = ""
    @Volatile var annee = 0
    @Volatile var genre = ""
    /** Couleur vive, seconde et fond, en 0xRRGGBB. */
    @Volatile var couleurs = intArrayOf(0x4FA3FF, 0xFF7AC6, 0x0A0C12)
    /** Couleur qui frappe le plus dans la pochette, ou −1. */
    @Volatile var dominante = -1
    /** Les images du diaporama, `null` tant qu'on les cherche ou si personne ne les montre. */
    @Volatile var images: List<String>? = null
    @Volatile var secondesParImage = 8f
    @Volatile var auRythme = true
    @Volatile var particules = Particules.AUTOMATIQUE
    @Volatile var economie = false
    @Volatile var chaleur = 0
    /** Montées, drops, pauses et accents changent la vitesse, la lumière et les couleurs. */
    @Volatile var reactions = true
    /** Les mots animés, par-dessus ou dans « Texte ». */
    @Volatile var mots = Mots()
    /** L'allure du disque pris à la main, ou 1 : la scène avance, freine et recule avec lui. */
    @Volatile var allure = 1f
}

/** Une couche que dessine l'écran lui-même, au-dessus de la carte graphique. */
class Dessus(
    val couche: Couche, val visuel: Visuel, val instant: Instant, val opacite: Float,
    /** Rien dessous : elle pose son propre fond. */
    val auFond: Boolean,
    /** Une image en gros pixels, déjà calculée. */
    val pixels: Bitmap? = null
)

/**
 * La plateforme en gros pixels, prête à être agrandie. Trois images tournent : l'écran peut encore lire
 * la précédente pendant que la suivante s'écrit.
 */
private class PlateformeEnImage {
    private val jeu = Plateforme()
    private val images = arrayOfNulls<Bitmap>(3)
    private var rang = 0

    fun dessiner(e: Instant, format: Float, auFond: Boolean): Bitmap {
        jeu.avancer(e, format, auFond)
        rang = (rang + 1) % images.size
        val b = images[rang]?.takeIf { it.width == jeu.largeur && it.height == jeu.hauteur }
            ?: Bitmap.createBitmap(jeu.largeur, jeu.hauteur, Bitmap.Config.ARGB_8888).also { images[rang] = it }
        b.setPixels(jeu.points, 0, jeu.largeur, 0, 0, jeu.largeur, jeu.hauteur)
        return b
    }
}

/** Ce qu'une couche garde d'une image à l'autre. */
private class EtatDeCouche(temps: Double) {
    val oreille = OreilleDeCouche()
    val instant = Instant().apply { this.temps = temps }
    val u = FloatArray(Bloc36.NOMBRES)
    val repere = Repere()
    val climat = Climat()
    val ciel = Ciel()
    val reactions = Reactions()
    val plateforme by lazy(LazyThreadSafetyMode.NONE) { PlateformeEnImage() }
    var monde: Monde? = null
    /** Les mots de « Texte ». */
    var mots: MotsAnimes? = null
}

private class EnJeu(val scene: Scene, temps: Double) {
    val etats = Array(scene.couches.size) { EtatDeCouche(temps) }
    fun rendre() = etats.forEach { it.monde?.rendre(); it.monde = null }
}

private class Prete(
    val couche: Couche, val visuel: Visuel, val etat: EtatDeCouche, val programmes: List<Programme>,
    val vue: Diaporama.Vue?, var melange: Melange,
    /** Le mot de « Texte », ou celui que porte la photo. */
    var ecrit: Ecrit? = null
) {
    val nue: Boolean get() = melange == Melange.REMPLACER && couche.opacite >= 1f &&
        couche.decalage == 0f && couche.agrandi == 1f && couche.miroir == Miroir.AUCUN
}

private class Etage(
    val couches: List<Prete>, val pret: Boolean, val fond: Int, val dessus: List<Dessus>,
    /** Ce que le morceau change à l'image entière, d'après sa première couche. */
    val reactions: Reactions?
)

/**
 * Le moteur des animations : il écoute, choisit la scène, empile ses couches et fond l'ancienne dans la
 * nouvelle, comme celui de 36MusicPC.
 *
 * ⚠️ Tout se passe sur le fil d'OpenGL, sauf [entree] et [dessus].
 */
class Moteur(
    private val contexte: Context, private val analyse: AnalyseVisuelle, val entree: Entree = Entree()
) {
    @Volatile var dessus: List<Dessus> = emptyList()
        private set
    /** Vrai tant que quelque chose bouge encore à l'écran, même en pause. */
    @Volatile var bouge = true
        private set
    /** Images par seconde que l'appareil tient bien. */
    @Volatile var images = 60
        private set
    /** La carte graphique ne sait rien dessiner de tout cela. */
    @Volatile var echec = false
        private set
    /** Ce qui est à l'écran, en toutes lettres : le choix automatique peut ainsi se nommer. */
    @Volatile var sceneEnCours = ""
        private set
    /** Dossier vide ou illisible : le diaporama n'a rien à montrer. */
    @Volatile var sansImage = false
        private set

    /** L'animation demandée est à l'écran, seule : ni attente ni fondu. */
    @Volatile var prete = false
        private set

    /** Secondes depuis lesquelles l'animation demandée se prépare ; 0 quand elle est prête. */
    @Volatile var attente = 0f
        private set

    val allure = Allure()
    val puce = Capacites()
    private val chrono = Chrono(puce.chrono)
    val atelier = Atelier(contexte)
    private val lecteur = LecteurDImages(contexte, coteDesPhotos(contexte))
    private val diaporama = Diaporama(lecteur)
    private val photos = ImagesEnTexture()
    private val brume = Brume()
    private val etoffe = EtoffeEnTexture()
    private val lettres = Lettres()
    private val presse = Presse()
    private val mots = MotsAnimes(contexte)
    /** Le mot posé par-dessus tout, et ses données. */
    private var legende: Ecrit? = null
    private val duMot = FloatArray(Bloc36.NOMBRES)
    private var toileDuMot: Toile? = null
    private val regisseur = Regisseur()
    private val tournee = Tournee()
    private val moment = Moment()
    private val reactions = Reactions()
    private var maintenant: EnJeu? = null
    private var ancien: EnJeu? = null
    private var fondu = 1f
    private var temps = 0.0
    /** Largeur sur hauteur de l'écran. */
    private var format = 1f
    private var imagesDepuis = 0
    private var diaporamaVu = 1e6f
    private var simple: Scene? = null

    private var toiles = emptyList<Toile>()
    private var enTrop = 0
    private var halos = emptyList<Toile>()
    private var retours = emptyList<Toile>()
    private var dernierRetour = 0
    private var toilesDuMonde: ToilesDuMonde? = null
    private val libres = ArrayDeque<Int>()

    private val tampon = IntArray(1)
    private val pas: Int
    private val envoi: ByteBuffer
    private val nombres: java.nio.FloatBuffer
    private val derniere = FloatArray(Bloc36.NOMBRES).apply {
        // Lumière, couleurs et agrandissement de l'image entière : ⚠️ à zéro, l'écran serait noir.
        fill(1f, Bloc36.LOOK, Bloc36.LOOK + 3)
    }

    init {
        val n = IntArray(1)
        glGetIntegerv(GL_UNIFORM_BUFFER_OFFSET_ALIGNMENT, n, 0)
        val a = maxOf(n[0], 4)
        pas = (Bloc36.OCTETS + a - 1) / a * a
        glGenBuffers(1, tampon, 0)
        envoi = ByteBuffer.allocateDirect(pas * (PLACES + 2)).order(ByteOrder.nativeOrder())
        nombres = envoi.asFloatBuffer()
        glDisable(GL_DITHER)
        for (p in COMMUNS) atelier.demander(p)
    }

    /** Le programme de pose dépend du sens de l'image : l'écran se lit de bas en haut. */
    private fun pose(ecran: Boolean) = if (ecran) "${Atelier.ECRAN}|show.frag" else "show.frag"

    /** Dessine une image dans [cadre]. [dt] : secondes depuis la précédente. */
    fun dessiner(largeur: Int, hauteur: Int, cadre: Int, ecran: Boolean, dt: Float) {
        val e = entree
        format = largeur.toFloat() / hauteur.coerceAtLeast(1)
        allure.voulu = if (e.economie) 30 else 60
        if (allure.chaleur != e.chaleur) allure.chaleur = e.chaleur
        images = allure.images
        temps += dt
        analyse.avancer(dt, e.enLecture)
        val son = analyse.son
        son.suivre(e.carte.takeIf { e.enLecture }, e.position)
        moment.lire(e.carte, e.position)
        if (e.reactions) reactions.lire(son) else reactions.neutre()
        diaporama.secondes = e.secondesParImage
        diaporama.auRythme = e.auRythme
        diaporama.particules = e.particules
        diaporama.ouvrir(e.images)

        choisirLaScene(son, dt)
        val ici = maintenant!!
        val etage = preparer(ici, son, dt)
        if (atelier.impossible(pose(ecran)) || COMMUNS.any(atelier::impossible)) echec = true
        val pose = atelier.demander(pose(ecran))
        val pret = etage.pret && pose != null && COMMUNS.all { atelier.pret(it) != null }
        // Le fondu attend que la nouvelle scène soit construite : l'ancienne reste en place.
        if (ancien == null) fondu = 1f else if (pret) {
            fondu += dt / if (ici.scene.couches.size > 1) ici.scene.fondu.coerceAtLeast(0.05f) else 0.45f
        }
        if (fondu >= 1f) {
            ancien?.rendre()
            ancien = null
            fondu = 1f
        }
        val vieux = ancien?.let { preparer(it, son, if (partage(it, ici)) 0f else dt) }
        ecrireLesMots(etage, vieux, son, dt)
        val t = fondu.coerceIn(0f, 1f)
        publierLeDessus(etage, vieux, if (pret) t else 0f)
        prete = pret && ancien == null
        attente = if (pret || sansImage) 0f else attente + dt
        bouge = !analyse.calme || ancien != null || !pret || mots.bouge ||
            ici.etats.any { it.mots?.bouge == true }
        reposerLeDiaporama(dt)

        val a = vieux?.takeIf { it.pret && it.couches.isNotEmpty() }
        val b = etage.takeIf { pret && it.couches.isNotEmpty() }
        if (pose == null || (a == null && b == null)) {
            glBindFramebuffer(GL_FRAMEBUFFER, cadre)
            glViewport(0, 0, largeur, hauteur)
            glClearColor(0.02f, 0.025f, 0.035f, 1f)
            glClear(GL_COLOR_BUFFER_BIT)
            return
        }
        val r = etage.reactions
        val rAvant = vieux?.reactions ?: r
        fun teinte(de: (Reactions) -> Float): Float {
            val avant = rAvant?.let(de) ?: 1f
            return avant + ((r?.let(de) ?: 1f) - avant) * t
        }
        derniere[Bloc36.LOOK] = teinte(Reactions::lumiere)
        derniere[Bloc36.LOOK + 1] = teinte(Reactions::couleur)
        derniere[Bloc36.LOOK + 2] = teinte(Reactions::taille)
        val halo = if (!allure.palier.effets) 0f else {
            val avant = ancien?.scene?.halo ?: ici.scene.halo
            (avant + (ici.scene.halo - avant) * t) * teinte(Reactions::halo)
        }
        val aPeser = ancien == null && ++imagesDepuis >= IMAGES_ENTRE_MESURES && chrono.commencer()
        composer(a, b, if (a != null && b != null) t else if (b != null) 1f else 0f, halo,
            largeur, hauteur, cadre, pose, ecran)
        if (aPeser) {
            chrono.finir()
            imagesDepuis = 0
        }
        // Un fondu calcule deux scènes : il ne dit rien de celle qui reste.
        if (ancien != null) return
        chrono.lire()?.let(allure::peser)
        allure.avancer(dt)
    }

    private fun partage(a: EnJeu, b: EnJeu) = a.scene.couches.any { it.visuel == Visuel.DIAPORAMA } &&
        b.scene.couches.any { it.visuel == Visuel.DIAPORAMA }

    private fun choisirLaScene(son: Son, dt: Float) {
        val scene = when (val d = entree.demande) {
            Demande.Automatique -> regisseur.choisir(son, entree.carte, moment, dt)
            is Demande.UneScene -> d.scene
            is Demande.Une -> {
                val n = if (d.variante != Demande.TOUR) d.variante
                else tournee.choisir(d.visuel, son, entree.carte, moment, dt, !entree.enLecture)
                simple?.takeIf {
                    val c = it.couches[0]
                    c.visuel == d.visuel && c.variante == n
                } ?: Scene.simple(d.visuel, n).also { simple = it }
            }
        }
        if (maintenant?.scene === scene) return
        val neuve = EnJeu(scene, temps)
        val derniere = maintenant
        // Un second changement pendant un fondu repart de ce qui domine à l'écran.
        if (fondu > 0.5f || ancien == null) {
            ancien?.rendre()
            ancien = derniere
        } else derniere?.rendre()
        maintenant = neuve
        fondu = if (ancien == null) 1f else 0f
        sceneEnCours = scene.nom
        allure.entrer(scene.nom)
    }

    private fun publierLeDessus(neuf: Etage, vieux: Etage?, t: Float) {
        if (neuf.dessus.isEmpty() && vieux?.dessus.isNullOrEmpty()) {
            if (dessus.isNotEmpty()) dessus = emptyList()
            return
        }
        // Les anciens dessins s'effacent seulement si rien ne vient les recouvrir.
        val part = if (neuf.couches.isNotEmpty()) 1f - t else 1f
        fun avec(d: Dessus, k: Float) = Dessus(d.couche, d.visuel, d.instant, d.opacite * k, d.auFond, d.pixels)
        dessus = (if (vieux != null) vieux.dessus.map { avec(it, part) } else emptyList()) +
            neuf.dessus.map { avec(it, t) }
    }

    /** Le diaporama rend sa mémoire quelques secondes après avoir quitté l'écran. */
    private fun reposerLeDiaporama(dt: Float) {
        val vu = maintenant!!.scene.couches.any { it.visuel == Visuel.DIAPORAMA } ||
            ancien?.scene?.couches?.any { it.visuel == Visuel.DIAPORAMA } == true
        sansImage = vu && diaporama.vide
        if (vu) {
            diaporamaVu = 0f
            photos.trier(diaporama::tient)
        } else {
            val avant = diaporamaVu
            diaporamaVu += dt
            if (avant < OUBLI && diaporamaVu >= OUBLI) {
                diaporama.reposer()
                photos.rendre()
                etoffe.rendre()
            }
        }
    }

    /** Une animation que cet appareil ne sait pas dessiner laisse la place à sa cousine plus simple. */
    private fun possible(c: Couche): Pair<Visuel, Int> {
        var v = c.visuel
        var n = c.variante
        repeat(3) {
            val rate = when {
                v.dessine || v == Visuel.DIAPORAMA -> false
                v == Visuel.TEXTE -> EFFETS_DE_TEXTE.indices.none { seConstruit(it, Emploi.SCENE) }
                else -> programmesDe(v).any(atelier::impossible)
            }
            if ((v.monde && !puce.mondes) || rate) {
                val (w, m) = v.plusSimple(n)
                n = m
                v = if (w == v) Visuel.SPECTRE.also { n = 0 } else w
            }
        }
        return v to n
    }

    private fun seConstruit(effet: Int, emploi: Emploi) = !atelier.impossible(emploi.fichier(effet))

    private fun avancerLesMots(m: MotsAnimes, c: Consigne, son: Son, dt: Float, tour: Int?, emploi: Emploi): Ecrit? {
        val e = m.avancer(c, son, dt, tour, emploi, { seConstruit(it, emploi) }) {
            atelier.demander(emploi.fichier(it)) != null
        }
        m.aPreparer?.let { atelier.demander(emploi.fichier(it)) }
        return e
    }

    /**
     * Avance les mots d'une image. Dans le diaporama, le mot est confié à la photo ; ailleurs, il se pose
     * sur l'écran.
     */
    private fun ecrireLesMots(neuf: Etage, vieux: Etage?, son: Son, dt: Float) {
        legende = null
        val m = entree.mots
        val porteuse = neuf.couches.firstOrNull { it.vue != null }
        val photo = porteuse?.takeIf { it === neuf.couches[0] && !diaporama.enJeu }
        // « Texte » porte déjà ses mots, et un dessin de l'écran posé sur son propre fond les cacherait.
        if (m.quand == QuandMots.JAMAIS || neuf.couches.any { it.visuel == Visuel.TEXTE } ||
            neuf.dessus.any { it.auFond }
        ) {
            val reste = photo?.let { mots.remettre(dt) }
            if (reste != null) photo.ecrit = reste else if (vieux == null) mots.oublier()
        } else {
            val c = Consigne(m, entree.titre, entree.artiste, m.effet, format = format)
            val tour = porteuse?.let { diaporama.rang }
            if (photo != null && m.profondeur == ProfondeurMots.IMAGE) {
                val e = avancerLesMots(mots, c, son, dt, tour, Emploi.FOND)
                photo.ecrit = mots.derriereLaPhoto(e, c, photo.vue!!.maintenant, format, dt)
            } else {
                // La photo reprend sa taille avant de recevoir le mot.
                val reste = photo?.let { mots.remettre(dt) }
                if (reste != null) photo.ecrit = reste
                else if (porteuse != null && diaporama.porteUnMot) {
                    porteuse.ecrit = avancerLesMots(mots, c, son, dt, tour, Emploi.PHOTO)
                        ?.also { mots.dansLaPhoto(it, c, porteuse.vue!!.maintenant, format) }
                } else legende = avancerLesMots(mots, c, son, dt, tour, Emploi.ECRAN)?.also {
                    mots.surLEcran(it, c)
                    // Les couleurs de l'animation dessous : celles de l'image, si elle les suit.
                    neuf.couches.firstOrNull()?.etat?.u?.copyInto(duMot)
                }
            }
        }
        // Une photo réduite le reste tant qu'elle s'efface.
        if (vieux != null) vieux.couches.firstOrNull()?.takeIf { it.vue != null }?.let { v ->
            mots.dernierDerriere()?.let { v.ecrit = it }
        }
    }

    private fun programmesDe(v: Visuel): List<String> = when {
        v.monde -> PROGRAMMES_DES_MONDES.getValue(v)
        v == Visuel.ALCHIMIE -> ALCHIMIE
        else -> PROGRAMMES.getValue(v)
    }

    private fun preparer(p: EnJeu, son: Son, dt: Float): Etage {
        val couches = ArrayList<Prete>()
        val poses = ArrayList<Dessus>()
        var pret = true
        var fond = 0
        var premieres: Reactions? = null
        for ((i, c) in p.scene.couches.withIndex()) {
            val etat = p.etats[i]
            val (visuel, variante) = possible(c)
            val e = etat.instant
            val f = etat.oreille.entendre(son, c, dt)
            // Un drop emporte tout : le mouvement s'accélère un instant.
            val propres = etat.reactions.pour(reactions, visuel, diaporama.effet)
            if (premieres == null) premieres = propres
            val vite = (1f + 1.3f * son.elan) * propres.vitesse * entree.allure
            e.son = f
            e.dt = dt
            e.enLecture = entree.enLecture
            if (entree.enLecture || !analyse.calme) {
                e.temps = maxOf(0.0, e.temps + dt * vite)
                val allant = (f.bpm / 120f).coerceIn(0.5f, 1.6f) *
                    (0.45f + 0.45f * moment.niveau + 0.55f * f.energie)
                e.chemin += dt * vite * allant * 6.5f
            }
            e.position = entree.position
            e.duree = entree.duree
            e.genre = entree.genre
            e.titre = entree.titre
            e.artiste = entree.artiste
            e.annee = entree.annee
            e.carte = entree.carte
            e.moment = moment
            e.variante = variante
            e.intensite = c.intensite * propres.force
            e.part = allure.palier.part
            e.effets = allure.palier.effets
            colorer(e, c, visuel)
            val dessous = couches.isEmpty() && poses.isEmpty()
            if (visuel.dessine) {
                val pixels = if (visuel == Visuel.PLATEFORME) etat.plateforme.dessiner(e, format, dessous) else null
                poses += Dessus(c, visuel, e, c.opacite, dessous, pixels)
                continue
            }
            val u = etat.u
            Bloc36.remplir(u, e)
            var vue: Diaporama.Vue? = null
            var ecrit: Ecrit? = null
            val noms = if (visuel == Visuel.DIAPORAMA) {
                vue = diaporama.avancer(e, u, c.couleurs == null) { atelier.demander(it) != null }
                diaporama.aPreparer?.let(atelier::demander)
                if (vue == null) {
                    // Rien à montrer encore : l'image d'avant reste, sauf si rien ne viendra.
                    if (diaporama.vide) poses += Dessus(c, visuel, e, c.opacite, dessous) else pret = false
                    continue
                }
                val brumeux = diaporama.fichier in Brume.BRUMEUX
                if (atelier.impossible(diaporama.fichier) || brumeux && atelier.impossible(Brume.FICHIER)) SIMPLE
                else if (brumeux) listOf(Brume.FICHIER, diaporama.fichier) else listOf(diaporama.fichier)
            } else if (visuel == Visuel.TEXTE) {
                val m = etat.mots ?: MotsAnimes(contexte).also { etat.mots = it }
                // Seule à l'écran, l'animation n'attend pas : ses mots sont toujours là.
                val d = Consigne(entree.mots, e.titre, e.artiste, variante, e.intensite, true, format)
                ecrit = avancerLesMots(m, d, f, dt, null, Emploi.SCENE)
                if (ecrit == null) {
                    pret = false
                    continue
                }
                m.surLEcran(ecrit, d)
                u[Bloc36.TEMPS] = ecrit.temps
                listOf(Emploi.SCENE.fichier(ecrit.effet))
            } else programmesDe(visuel)
            completer(visuel, variante, etat, e, u)
            val programmes = noms.mapNotNull(atelier::demander)
            // Le cube de brume se calcule sur quelques images avant de servir.
            if (programmes.size != noms.size || noms[0] == Brume.FICHIER && !brume.remplir(programmes[0])) {
                pret = false
                continue
            }
            if (couches.isEmpty()) fond = e.couleurs[2]
            val melange = if (couches.isEmpty() && c.melange != Melange.REMPLACER) Melange.TRANSPARENCE
            else c.melange
            couches += Prete(c, visuel, etat, programmes, vue, melange, ecrit)
        }
        return Etage(couches, pret, fond, poses, premieres)
    }

    private fun colorer(e: Instant, c: Couche, v: Visuel) {
        val s = c.couleurs ?: entree.couleurs
        e.couleurs[0] = s[0]
        e.couleurs[1] = s[1]
        e.couleurs[2] = if (c.couleurs == null) s[2] else mele(s[2], 0, 0.35f)
        if (v == Visuel.AMBIANCE) {
            // Ce fond reprend la pochette elle-même, moins vive que les autres animations.
            val base = if (c.couleurs == null && entree.dominante >= 0) entree.dominante else s[0]
            e.couleurs[0] = base
            e.couleurs[1] = mele(base, s[1], 0.5f)
            e.couleurs[2] = mele(base, 0, 0.6f)
        }
    }

    /** Ce que certaines animations attendent en plus du son. */
    private fun completer(v: Visuel, variante: Int, etat: EtatDeCouche, e: Instant, u: FloatArray) {
        val ecart = ECARTS[v] ?: return
        etat.repere.avancer(e, ecart.start, ecart.endInclusive).copyInto(u, Bloc36.OEIL)
        Bloc36.frappes(u, e.son, 0f)
        val c = etat.ciel.copier(etat.climat.avancer(e))
        if (v == Visuel.MAISON && variante > 0) {
            val balance = sin(e.temps * 0.021).toFloat()
            when (variante) {
                1 -> {
                    c.heure = (0.97f + 0.12f * balance).let { it - floor(it) }
                    c.nuages *= 0.4f
                    c.pluie = 0f
                    c.depuisEclair = 60f
                }
                2 -> {
                    c.heure = 0.5f + 0.17f * balance
                    c.nuages = 0.18f + 0.2f * (0.5f - 0.5f * balance)
                    c.pluie = 0f
                    c.depuisEclair = 60f
                }
                else -> {
                    c.heure = 0.80f + 0.05f * balance
                    c.nuages = 1f
                    c.pluie = 1f
                    c.mouille = 1f
                    if (c.depuisEclair > 30f) {
                        c.eclair = e.son.nombreTemps / 16
                        c.depuisEclair = e.son.depuis +
                            e.son.nombreTemps % 16 * 60f / e.son.bpm.coerceAtLeast(60f)
                    }
                }
            }
        }
        // La mer ne brille que la nuit.
        if (v == Visuel.PLAGE && variante == 2) {
            c.heure = (0.99f + 0.07f * sin(e.temps * 0.021).toFloat()).let { it - floor(it) }
            c.nuages *= 0.4f
            c.pluie = 0f
            c.mouille = 0f
        }
        c.ranger(u, Bloc36.CIEL)
        lettres.ranger(u, e)
    }

    private fun composer(
        a: Etage?, b: Etage?, t: Float, halo: Float, largeur: Int, hauteur: Int, cadre: Int, pose: Programme,
        ecran: Boolean
    ) {
        val k = allure.echelle(largeur, hauteur)
        val l = (largeur * k).toInt().coerceAtLeast(8)
        val h = (hauteur * k).toInt().coerceAtLeast(8)
        val seul = a == null && b != null && b.couches.size == 1 && b.couches[0].nue
        preparerLesToiles(l, h, if (seul) 1 else TOILES)
        if (!seul || b!!.couches[0].vue == null) photos.oublierLaMontree()

        glDisable(GL_BLEND)
        glDisable(GL_DEPTH_TEST)
        glDisable(GL_SCISSOR_TEST)
        val toutes = ((a?.couches ?: emptyList()) + (b?.couches ?: emptyList())).take(PLACES - 1)
        for ((i, c) in toutes.withIndex()) {
            val u = c.etat.u
            u[0] = l.toFloat()
            u[1] = h.toFloat()
            u[Bloc36.COUCHE] = c.melange.ordinal.toFloat()
            u[Bloc36.COUCHE + 1] = c.couche.opacite
            u[Bloc36.COUCHE + 2] = c.couche.decalage
            u[Bloc36.COUCHE + 3] = c.couche.agrandi
            u[Bloc36.FORME] = c.couche.miroir.ordinal.toFloat()
            c.vue?.let { v ->
                // Un mot dont le shader manque encore attend la prochaine image.
                c.ecrit = c.ecrit?.takeIf { atelier.demander(it.emploi.fichier(it.effet)) != null }
                val carte = c.ecrit?.carte
                c.ecrit?.let {
                    u.copyInto(duMot)
                    duMot[0] = if (carte != null) l.toFloat() else v.maintenant.largeur.toFloat()
                    duMot[1] = if (carte != null) h.toFloat() else v.maintenant.hauteur.toFloat()
                    duMot[Bloc36.TEMPS] = it.temps
                    ranger(MOT_PHOTO, duMot)
                }
                if (carte != null) {
                    u[0] = (l * carte[2]).coerceAtLeast(8f)
                    u[1] = (h * carte[3]).coerceAtLeast(8f)
                }
                // Réduite, la photo ne remplit pas l'image gardée : elle part de la photo d'avant.
                val gardable = toiles[0].takeIf { seul && carte == null }
                u[Bloc36.SOL + 3] = if (photos.retenir(v.maintenant, v.avant, v.continu, gardable)) 1f else 0f
            }
            if (c.visuel.monde) {
                val m = c.etat.monde?.takeIf { it.visuel == c.visuel }
                    ?: Monde(c.visuel).also { c.etat.monde?.rendre(); c.etat.monde = it }
                m.placer(u, c.etat.instant.chemin)
            }
            ranger(i, u)
        }
        derniere[0] = largeur.toFloat()
        derniere[1] = hauteur.toFloat()
        derniere[Bloc36.COUCHE + 1] = t
        derniere[Bloc36.FORME] = halo
        ranger(PLACES - 1, derniere)
        legende?.let {
            duMot[0] = l.toFloat()
            duMot[1] = h.toFloat()
            duMot[Bloc36.TEMPS] = it.temps
            ranger(MOT_ECRAN, duMot)
        }
        // Une photo qui s'en va garde son mot le temps du fondu.
        presse.garder { id ->
            toutes.any { c ->
                val v = c.vue
                v != null && (id == v.maintenant.id && (c.ecrit?.emploi == Emploi.PHOTO || a != null && c in a.couches) ||
                    id == v.avant.id && v.avant.id != v.maintenant.id)
            }
        }
        glBindBuffer(GL_UNIFORM_BUFFER, tampon[0])
        envoi.position(0)
        glBufferData(GL_UNIFORM_BUFFER, envoi.capacity(), envoi, GL_STREAM_DRAW)

        libres.clear()
        for (i in toiles.indices.reversed()) libres.addLast(i)
        val premier = a?.let { empiler(it, 0, toutes.size) }
        val second = b?.let { empiler(it, a?.couches?.size ?: 0, toutes.size) }
        val de = premier ?: second!!
        val vers = second ?: premier!!
        lier(PLACES - 1)
        if (halo > 0f) eclairer(de, vers)
        glBindFramebuffer(GL_FRAMEBUFFER, cadre)
        glViewport(0, 0, largeur, hauteur)
        glUseProgram(pose.numero)
        Toile.brancher(0, toiles[de].texture)
        Toile.brancher(1, toiles[vers].texture)
        for (i in halos.indices) Toile.brancher(9 + i, halos[i].texture)
        glDrawArrays(GL_TRIANGLES, 0, 3)
        legende?.let { poserLaLegende(it, toiles[vers].texture, l, h, largeur, hauteur, cadre, ecran) }
    }

    /**
     * Dessine le mot dans une image à part, à la finesse de l'animation, puis la pose sur l'écran. [dessous] :
     * la scène déjà composée, que lisent les couleurs contraires.
     */
    private fun poserLaLegende(
        e: Ecrit, dessous: Int, l: Int, h: Int, largeur: Int, hauteur: Int, cadre: Int, ecran: Boolean
    ) {
        val p = atelier.demander(Emploi.ECRAN.fichier(e.effet)) ?: return
        val calque = atelier.demander(if (ecran) "${Atelier.ECRAN}|$CALQUE" else CALQUE) ?: return
        val t = toileDuMot?.takeIf { it.largeur == l && it.hauteur == h } ?: run {
            toileDuMot?.rendre()
            Toile(l, h, GL_RGBA8).also { toileDuMot = it }
        }
        val z = e.zone(format)
        if (z[2] <= z[0] || z[3] <= z[1]) return
        fun fenetre(la: Int, ha: Int, retournee: Boolean) {
            val x0 = (z[0] * la).toInt()
            val x1 = ceil(z[2] * la).toInt()
            val y0 = (z[1] * ha).toInt()
            val y1 = ceil(z[3] * ha).toInt()
            glScissor(x0, if (retournee) ha - y1 else y0, x1 - x0, y1 - y0)
        }
        t.viser()
        glClearColor(0f, 0f, 0f, 0f)
        glClear(GL_COLOR_BUFFER_BIT)
        glEnable(GL_SCISSOR_TEST)
        fenetre(l, h, false)
        lier(MOT_ECRAN)
        presse.brancher(e, format, dessous = dessous)
        glUseProgram(p.numero)
        glDrawArrays(GL_TRIANGLES, 0, 3)

        glBindFramebuffer(GL_FRAMEBUFFER, cadre)
        glViewport(0, 0, largeur, hauteur)
        fenetre(largeur, hauteur, ecran)
        glEnable(GL_BLEND)
        glBlendFunc(GL_ONE, GL_ONE_MINUS_SRC_ALPHA)
        lier(PLACES - 1)
        glUseProgram(calque.numero)
        Toile.brancher(0, t.texture)
        glDrawArrays(GL_TRIANGLES, 0, 3)
        glDisable(GL_BLEND)
        glDisable(GL_SCISSOR_TEST)
    }

    private fun ranger(place: Int, u: FloatArray) {
        nombres.position(place * pas / 4)
        nombres.put(u)
    }

    private fun lier(place: Int) = glBindBufferRange(GL_UNIFORM_BUFFER, 0, tampon[0], place * pas, Bloc36.OCTETS)

    private fun preparerLesToiles(l: Int, h: Int, combien: Int) {
        val bonnes = toiles.isNotEmpty() && toiles[0].largeur == l && toiles[0].hauteur == h
        if (bonnes && toiles.size >= combien) {
            // Après un fondu, la place en trop est rendue au bout de quelques secondes.
            enTrop = if (toiles.size > combien) enTrop + 1 else 0
            if (enTrop < 240) return
            toiles.drop(combien).forEach { it.rendre() }
            toiles = toiles.take(combien)
            enTrop = 0
            return
        }
        if (bonnes) {
            toiles = toiles + List(combien - toiles.size) { Toile(l, h, GL_RGB10_A2, miroir = true) }
            return
        }
        photos.oublierLaMontree()
        (toiles + halos).forEach { it.rendre() }
        toiles = List(combien) { Toile(l, h, GL_RGB10_A2, miroir = true) }
        halos = intArrayOf(4, 8, 16, 32).map {
            Toile((l / it).coerceAtLeast(4), (h / it).coerceAtLeast(4), GL_RGB10_A2, miroir = true)
        }
    }

    private fun prendre() = libres.removeLastOrNull() ?: 0

    /** Empile une scène ; rend l'image qui la contient. */
    private fun empiler(s: Etage, premiere: Int, limite: Int): Int {
        var dessous = -1
        for ((i, c) in s.couches.withIndex()) {
            val place = premiere + i
            if (place >= limite) break
            val propre = prendre()
            lier(place)
            peindre(c, toiles[propre], place)
            if (i == 0 && c.nue) {
                dessous = propre
                continue
            }
            if (dessous < 0) {
                // Une première couche transparente se pose sur la couleur de fond.
                dessous = prendre()
                toiles[dessous].viser()
                glClearColor(
                    (s.fond ushr 16 and 0xFF) / 255f, (s.fond ushr 8 and 0xFF) / 255f,
                    (s.fond and 0xFF) / 255f, 1f
                )
                glClear(GL_COLOR_BUFFER_BIT)
            }
            val sortie = prendre()
            toiles[sortie].viser()
            glUseProgram(atelier.pret(MELANGE)!!.numero)
            Toile.brancher(0, toiles[dessous].texture)
            Toile.brancher(1, toiles[propre].texture)
            glDrawArrays(GL_TRIANGLES, 0, 3)
            libres.addLast(dessous)
            libres.addLast(propre)
            dessous = sortie
        }
        return maxOf(dessous, 0)
    }

    private fun peindre(c: Prete, vers: Toile, place: Int) {
        val p = c.programmes
        var carte: FloatArray? = null
        when {
            c.visuel.monde -> {
                val e = c.etat.instant
                val t = toilesDuMonde(vers) ?: return
                val m = c.etat.monde!!
                m.avancer(p[0], e.part, e.variante)
                t.commencer()
                m.dessiner(p[1], p[2], e.part, e.variante)
                t.finir(p[3], p[4], e.effets, vers)
                return
            }
            c.visuel == Visuel.ALCHIMIE -> {
                deformer(p[0], vers)
                Toile.brancher(0, retours[dernierRetour].texture)
            }
            c.visuel == Visuel.TEXTE -> presse.brancher(c.ecrit!!, vers.largeur / vers.hauteur.toFloat())
            c.vue != null -> {
                val t = photos.textures(c.vue.maintenant)
                val e = c.ecrit
                if (e != null && t != null) {
                    lier(MOT_PHOTO)
                    val dessin = atelier.pret(e.emploi.fichier(e.effet))!!
                    if (e.emploi == Emploi.PHOTO) presse.encrer(e, c.vue.maintenant, t.first, t.second, dessin) else {
                        carte = e.carte
                        vers.viser()
                        glUseProgram(dessin.numero)
                        presse.brancher(e, vers.largeur / vers.hauteur.toFloat(), t.second, t.first)
                        glDrawArrays(GL_TRIANGLES, 0, 3)
                    }
                    lier(place)
                }
                photos.brancher(c.vue, presse::encree)
                c.vue.etoffe?.let(etoffe::brancher)
            }
        }
        if (p.size > 1 && c.visuel != Visuel.ALCHIMIE) brume.brancher()
        val k = carte
        if (k == null) vers.viser() else {
            // La photo réduite se pose sur son décor et son mot.
            fun en(v: Float, de: Int) = (v * de).roundToInt()
            glViewport(
                en(k[0], vers.largeur), en(k[1], vers.hauteur),
                en(k[2], vers.largeur).coerceAtLeast(1), en(k[3], vers.hauteur).coerceAtLeast(1)
            )
        }
        glUseProgram(p.last().numero)
        glDrawArrays(GL_TRIANGLES, 0, 3)
    }

    private fun toilesDuMonde(vers: Toile): ToilesDuMonde? {
        val la = toilesDuMonde
        if (la != null && voulu == vers.largeur to vers.hauteur) return la
        la?.rendre()
        voulu = vers.largeur to vers.hauteur
        return ToilesDuMonde(vers.largeur, vers.hauteur, puce).also { toilesDuMonde = it }
    }
    private var voulu = 0 to 0

    /** L'alchimie repart de sa propre image, un peu déformée à chaque fois. */
    private fun deformer(p: Programme, vers: Toile) {
        val k = (1280f / maxOf(vers.largeur, vers.hauteur)).coerceAtMost(1f)
        val l = (vers.largeur * k).toInt().coerceAtLeast(8)
        val h = (vers.hauteur * k).toInt().coerceAtLeast(8)
        if (retours.isEmpty() || retours[0].largeur != l || retours[0].hauteur != h) {
            retours.forEach { it.rendre() }
            retours = List(2) { Toile(l, h, puce.souvenir) }
            dernierRetour = 0
        }
        retours[1 - dernierRetour].viser()
        glUseProgram(p.numero)
        Toile.brancher(0, retours[dernierRetour].texture)
        glDrawArrays(GL_TRIANGLES, 0, 3)
        dernierRetour = 1 - dernierRetour
    }

    private fun eclairer(de: Int, vers: Int) {
        for (i in halos.indices) {
            halos[i].viser()
            glUseProgram(atelier.pret(if (i == 0) CLAIR else DOUX)!!.numero)
            Toile.brancher(0, if (i == 0) toiles[de].texture else halos[i - 1].texture)
            Toile.brancher(1, if (i == 0) toiles[vers].texture else halos[i - 1].texture)
            glDrawArrays(GL_TRIANGLES, 0, 3)
        }
    }

    /** L'écran s'en va : les fils de travail s'arrêtent, la mémoire part avec le contexte. */
    fun fermer() {
        atelier.fermer()
        lecteur.fermer()
    }

    companion object {
        private const val TOILES = 4
        /** Couches de deux scènes au plus, et un emplacement pour la pose finale. */
        private const val PLACES = 12
        /** Puis les données d'un mot : dans une photo, et par-dessus l'écran. */
        private const val MOT_PHOTO = PLACES
        private const val MOT_ECRAN = PLACES + 1
        private const val CALQUE = "calque.frag"
        private const val IMAGES_ENTRE_MESURES = 10
        private const val OUBLI = 12f
        private const val MELANGE = "compose_melange.frag"
        private const val CLAIR = "compose_clair.frag"
        private const val DOUX = "compose_doux.frag"
        val COMMUNS = listOf(MELANGE, CLAIR, DOUX)
        private val ALCHIMIE = listOf("milk.frag", "milk_show.frag")
        private val PROGRAMMES_DES_MONDES =
            Visuel.entries.filter { it.monde }.associateWith(Monde::programmes)
        private val PROGRAMMES = Visuel.entries.associateWith {
            val f = "${it.fichier}.frag"
            if (f in Brume.BRUMEUX) listOf(Brume.FICHIER, f) else listOf(f)
        }
        private val SIMPLE = listOf("photo_simple.frag")

        /** Secondes entre deux événements des animations mises en scène, au moins et au plus. */
        private val ECARTS = mapOf(
            // Un miroir reste essuyé un moment ; ailleurs, les événements se suivent de plus près.
            Visuel.BUEE to 8f..12f, Visuel.PEINTURE to 2f..5f, Visuel.MAISON to 2f..5f,
            Visuel.HUBLOT to 2f..5f, Visuel.PLANETES to 2f..5f, Visuel.PLAGE to 2f..5f,
            Visuel.TELEVISEUR to 3.2f..8f, Visuel.AFFICHES to 2.6f..5.5f,
            // Le temps de s'asseoir, de s'allonger, de montrer une étoile.
            Visuel.CONTEMPLATION to 2.4f..5f, Visuel.TRAIN to 3f..7f,
            Visuel.DESSIN to 2.2f..5f, Visuel.LUMIERES to 2.4f..6f
        )

        /** Tous les shaders d'une animation, pour les essais. */
        fun shadersDe(v: Visuel): List<String> = when {
            v.dessine -> emptyList()
            v.monde -> PROGRAMMES_DES_MONDES.getValue(v)
            v == Visuel.ALCHIMIE -> ALCHIMIE
            v == Visuel.TEXTE -> Emploi.entries.flatMap { e -> EFFETS_DE_TEXTE.indices.map(e::fichier) }.distinct() + CALQUE
            v == Visuel.DIAPORAMA -> (0 until STYLES_DIAPORAMA.size - 1).map(Diaporama::fichierDe).distinct()
            else -> PROGRAMMES.getValue(v)
        }

        fun mele(a: Int, b: Int, t: Float): Int {
            fun un(d: Int): Int {
                val x = a ushr d and 0xFF
                val y = b ushr d and 0xFF
                return (x + (y - x) * t).toInt() shl d
            }
            return un(16) or un(8) or un(0)
        }

        private fun coteDesPhotos(c: Context): Int {
            val g = c.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            return if (g.isLowRamDevice || g.memoryClass < 192) 1_280 else 1_920
        }
    }
}
