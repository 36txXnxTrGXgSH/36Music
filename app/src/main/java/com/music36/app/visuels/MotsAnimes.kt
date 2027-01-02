package com.music36.app.visuels

import android.content.Context
import com.music36.app.data.Mots
import com.music36.app.data.PlaceMots
import com.music36.app.data.QuandMots
import com.music36.app.data.ProfondeurMots
import java.nio.ByteBuffer
import java.util.concurrent.Executors
import kotlin.math.abs
import kotlin.math.pow

/**
 * Un effet de texte : son shader, la police qui lui va, ce qu'il [deborde] autour du mot en cadratins, la
 * [part] de la place qu'il laisse au mot, s'il le veut sur une seule [ligne], et s'il lui faut des lettres de
 * réserve pour le [brouille]r.
 */
class EffetDeTexte(
    val nom: String, val fichier: String, val police: Int, val deborde: Float,
    val part: Float = 1f, val ligne: Boolean = false, val brouille: Boolean = false
)

/** Tout l'écran. */
private const val PARTOUT = 1000f

/** ⚠️ Les réglages gardent le rang d'un effet : les nouveaux s'ajoutent à la fin. */
val EFFETS_DE_TEXTE = listOf(
    EffetDeTexte("Néon grésillant", "gresille", TUBE, 1.1f),
    EffetDeTexte("Néon arc-en-ciel", "arc", ARRONDIE, 1.1f),
    EffetDeTexte("Rideaux d'aurore", "aurore", GRAVEE, 2.4f),
    EffetDeTexte("Anneaux", "anneaux", TECHNIQUE, PARTOUT, ligne = true),
    EffetDeTexte("Flash de néon", "flash", ETROITE, 1.3f),
    EffetDeTexte("Double contour", "double", LIVRE, 1.5f, part = 0.92f),
    EffetDeTexte("Épines", "epines", GRAVEE, 0.9f),
    EffetDeTexte("Enseigne de bar", "enseigne", MELANGE, 1.2f, part = 0.80f),
    EffetDeTexte("Relief 3D", "relief", EPAISSE, 0.9f),
    EffetDeTexte("Chrome années 80", "chrome", PENCHEE, 0.9f),
    EffetDeTexte("Ronde de lettres", "ronde", ARRONDIE, 1f, ligne = true),
    EffetDeTexte("Générique de l'espace", "generique", ETROITE, PARTOUT),
    EffetDeTexte("Tableau à volets", "volets", TECHNIQUE, 0.5f, brouille = true),
    EffetDeTexte("Hologramme", "hologramme", TECHNIQUE, 1.2f),
    EffetDeTexte("Pixels", "pixels", EPAISSE, 0.5f),
    EffetDeTexte("Jeu de combat", "combat", AFFICHE, PARTOUT, part = 0.84f),
    EffetDeTexte("Blocs à construire", "blocs", EPAISSE, 0.7f),
    EffetDeTexte("Terminal", "terminal", CONSOLE, 0.8f, part = 0.82f),
    EffetDeTexte("Décodage", "decodage", CONSOLE, 0.7f, brouille = true),
    EffetDeTexte("Onomatopée", "onomatopee", PENCHEE, 1.3f, part = 0.76f),
    EffetDeTexte("Graffiti", "graffiti", PINCEAU, 1f),
    EffetDeTexte("Affiche en mouvement", "affiche", AFFICHE, PARTOUT),
    EffetDeTexte("Feu", "feu", AFFICHE, 1.5f),
    EffetDeTexte("Liquide", "liquide", ARRONDIE, 0.5f),
    EffetDeTexte("Éclats", "eclats", EPAISSE, 1.2f),
    EffetDeTexte("Tranches", "tranches", AFFICHE, 0.8f),
    EffetDeTexte("Glitch", "glitch", ETROITE, 0.9f),
    EffetDeTexte("Projecteurs", "projecteurs", AFFICHE, PARTOUT)
)

/** La première entrée change d'effet à chaque mot ; les suivantes sont dans l'ordre d'[EFFETS_DE_TEXTE]. */
val STYLES_TEXTE: Array<String> = arrayOf("Automatique") + EFFETS_DE_TEXTE.map { it.nom }

/** Les effets rangés pour le menu : titre du rayon, puis rangs dans [STYLES_TEXTE]. */
val RAYONS_TEXTE: List<Pair<String, IntArray>> = listOf(
    "Néons" to intArrayOf(1, 2, 5, 6, 8),
    "Lumière" to intArrayOf(3, 4, 14, 28),
    "En relief" to intArrayOf(9, 10, 11, 12, 13),
    "Jeu vidéo" to intArrayOf(15, 16, 17, 18, 19),
    "BD et rue" to intArrayOf(20, 21, 22, 7),
    "Matières" to intArrayOf(23, 24, 25, 26, 27)
)

/** Où se dessine un mot. ⚠️ Le rang est lu par les shaders. */
enum class Emploi(private val suffixe: String) {
    /** Une couche entière, avec son décor. */
    SCENE(""),
    /** Par-dessus l'écran. */
    ECRAN("_pose"),
    /** Dans une photo, derrière son sujet. */
    PHOTO("_pose"),
    /** Sous une photo réduite, qui sert aussi de fond. */
    FOND("_fond");

    fun fichier(effet: Int) = "texte_${EFFETS_DE_TEXTE[effet].fichier}$suffixe.frag"
}

/** Ce qu'on demande aux mots, à chaque image. */
class Consigne(
    val mots: Mots, val titre: String, val artiste: String,
    /** Un rang de [STYLES_TEXTE]. */
    val effet: Int,
    val force: Float = 1f, val toujours: Boolean = mots.quand == QuandMots.TOUJOURS,
    /** Proportions de l'image où le mot s'écrira. */
    val format: Float = 1f
)

/** Un mot à dessiner à cette image. */
class Ecrit(val effet: Int, val planche: Planche) {
    /** Temps de l'effet, en secondes. */
    var temps = 0f
    /** Secondes depuis l'arrivée, tirage au sort, numéro du mot. */
    var age = 0f
    var sort = 0f
    var numero = 0
    /** Basses : nombre, secondes depuis la dernière, sa force, niveau des graves. */
    val basses = FloatArray(4)
    var force = 1f
    var recues = 0
    /** Part visible. */
    var visible = 1f
    var emploi = Emploi.SCENE
    var derriere = false
    var inverse = false
    /** Centre du mot et place qu'il peut prendre, en parts de l'image ; taille demandée. */
    var x = 0.5f
    var y = 0.5f
    var placeX = PLACE_X
    var placeY = PLACE_Y
    var taille = 1f
    /** La photo posée devant : coin et taille, en parts de l'écran. */
    var carte: FloatArray? = null

    fun copie() = Ecrit(effet, planche).also {
        it.temps = temps; it.age = age; it.sort = sort; it.numero = numero; it.force = force
        basses.copyInto(it.basses)
        it.recues = recues; it.visible = visible; it.emploi = emploi; it.derriere = derriere
        it.inverse = inverse; it.x = x; it.y = y; it.placeX = placeX; it.placeY = placeY; it.taille = taille
        it.carte = carte
    }

    /** Hauteur d'un cadratin, en hauteurs d'image, pour que le mot tienne dans sa place. */
    fun cadratin(format: Float): Float {
        val plus = minOf(placeX * format / planche.large.coerceAtLeast(0.5f), placeY / planche.haut.coerceAtLeast(0.4f))
        return plus * taille.coerceIn(0.3f, 1.6f) * EFFETS_DE_TEXTE[effet].part
    }

    /** La partie de l'image touchée, de 0 à 1 : gauche, haut, droite, bas. */
    fun zone(format: Float): FloatArray {
        val em = cadratin(format)
        val bord = EFFETS_DE_TEXTE[effet].deborde
        val dx = (planche.large * 0.5f * 1.15f + bord) * em / format
        val dy = (planche.haut * 0.5f * 1.15f + bord) * em
        return floatArrayOf(x - dx, y - dy, x + dx, y + dy).also { z ->
            for (i in z.indices) z[i] = z[i].coerceIn(0f, 1f)
        }
    }

    /** Range tout dans [b], dans l'ordre de `Words` dans `text/base.wgsl`. */
    fun ranger(b: ByteBuffer, format: Float) {
        b.clear()
        fun quatre(a: Float, c: Float, d: Float, e: Float) { b.putFloat(a).putFloat(c).putFloat(d).putFloat(e) }
        val p = planche
        quatre((p.lettres.size - p.reserve).toFloat(), p.reserve.toFloat(), p.large, p.haut)
        quatre(x, y, cadratin(format), visible)
        quatre(age.coerceAtMost(600f), sort, (numero % 1_024).toFloat(), p.lignes.toFloat())
        quatre(basses[0], basses[1], basses[2], basses[3])
        quatre(
            emploi.ordinal.toFloat(), (if (derriere) 1f else 0f) + if (inverse) 2f else 0f, force,
            (recues % 1_024).toFloat()
        )
        val c = carte
        if (c == null) quatre(0f, 0f, 0f, 0f) else quatre(c[0], c[1], c[2], c[3])
        p.rangees.forEach(b::putFloat)
        p.colonnes.forEach(b::putInt)
        for (l in p.lettres) {
            quatre(l.x, l.y, l.demiX, l.demiY)
            quatre(l.u, l.v, l.largeur, l.hauteur)
        }
        while (b.position() < OCTETS) b.putInt(0)
        b.flip()
    }

    companion object {
        const val OCTETS = (6 + Planche.LIGNES + 12 + 2 * (Planche.PLUS + Planche.RESERVE)) * 16
        const val PLACE_X = 0.84f
        const val PLACE_Y = 0.44f
    }
}

/**
 * Le choix des mots et de leur moment : ils changent sur une basse, ou avec l'image du diaporama.
 *
 * ⚠️ Tout se passe sur le fil d'OpenGL, sauf la préparation des lettres. [preparer] fabrique une planche ;
 * [lancer] l'exécute à part.
 */
class MotsAnimes(
    private val tirage: Tirage = Tirage(),
    private val lancer: (() -> Unit) -> Unit = { FIL.execute(it) },
    private val preparer: (String, Int, Int, Boolean, Float) -> Planche?
) {
    constructor(c: Context) : this(
        preparer = { texte, police, lignes, brouille, format ->
            Planche.preparer(c, texte, police, lignes, brouille, format)
        }
    )

    private class Montre(
        val mot: String, val effet: Int, val police: Int, val planche: Planche, val sort: Float, val numero: Int,
        /** Basses à recevoir avant de partir, en apparition occasionnelle. */
        var reste: Int
    ) {
        var age = 0f
        var recues = 0
        /** Temps de sa disparition, ou −1 s'il reste. */
        var part = -1f
    }

    private class Suivant(val mot: String, val rang: Int, val effet: Int, val police: Int) {
        @Volatile var planche: Planche? = null
        /** Ce mot ne contient rien de dessinable. */
        @Volatile var vide = false
    }

    private var source: Any? = null
    private var liste = emptyList<String>()
    private var rang = -1
    private var ici: Montre? = null
    private var apres: Suivant? = null
    private var repos = 0f
    private var basses = -1
    private var tour = 0
    private var numero = 0
    private var temps = 0.0
    private var cle: List<Any>? = null
    private var endroit = 0f
    private var cache = false
    /** La photo réduite devant le mot : milieu et taille, puis leur vitesse. */
    private var cadre: FloatArray? = null
    /** Le dernier mot passé derrière elle : son décor reste en place entre deux mots. */
    private var derriere: Ecrit? = null

    /** L'effet du prochain mot, à préparer. */
    val aPreparer: Int? get() = apres?.effet
    /** Un mot arrive, s'en va ou se prépare : l'écran ne peut pas se reposer. */
    val bouge: Boolean get() = ici?.let { it.age < 2f || it.part >= 0f } ?: (apres != null && numero == 0) ||
        cadre?.let { c -> (4 until 8).any { abs(c[it]) > 0.002f } } == true

    /** Le texte a pu changer. Sans mots choisis : le titre et l'artiste du morceau. */
    private fun relire(c: Consigne) {
        val propre = c.mots.texte.trim()
        val neuve = listOf(propre, c.mots.majuscules, if (propre.isEmpty()) c.titre to c.artiste else "")
        if (neuve == source) return
        source = neuve
        val mots = c.mots.liste.ifEmpty { listOf(court(c.titre), c.artiste.trim()).filter { it.isNotEmpty() } }
            .ifEmpty { listOf("36Music") }
        liste = if (c.mots.majuscules) mots.map { it.uppercase() } else mots
        rang = -1
        apres = null
        // Le mot à l'écran n'est plus dans la liste : il laisse la place dès que le suivant est prêt.
        ici?.let { if (it.mot !in liste) it.reste = 0 }
    }

    /** Choisit le mot, l'effet et la police suivants, et prépare les lettres à part. */
    private fun prevoir(c: Consigne, possible: (Int) -> Boolean) {
        val voulu = (c.effet - 1).takeIf { it in EFFETS_DE_TEXTE.indices && possible(it) }
        val effet = voulu ?: apres?.effet?.takeIf { c.effet <= 0 && possible(it) } ?: run {
            val bons = EFFETS_DE_TEXTE.indices.filter(possible)
            tirage.tirer(bons, listOfNotNull(ici?.effet)) ?: return
        }
        val police = if (c.mots.police in POLICES.indices) c.mots.police else EFFETS_DE_TEXTE[effet].police
        if (apres?.let { it.effet == effet && it.police == police } == true) return
        val n = liste.size
        val r = when {
            c.mots.hasard && n > 1 -> {
                val k = tirage.lancer(if (rang < 0) n else n - 1)
                if (rang in 0..k) k + 1 else k
            }
            rang < 0 -> 0
            else -> (rang + 1) % n
        }
        val mot = liste[r]
        val e = EFFETS_DE_TEXTE[effet]
        val neuf = Suivant(mot, r, effet, police)
        val memes = ici?.takeIf {
            it.mot == mot && it.police == police && (it.planche.reserve > 0) == e.brouille &&
                (EFFETS_DE_TEXTE[it.effet].ligne == e.ligne || it.planche.lignes == 1)
        }
        if (memes != null) neuf.planche = memes.planche else {
            val format = c.format
            lancer {
                val p = runCatching { preparer(mot, police, if (e.ligne) 1 else Planche.LIGNES, e.brouille, format) }
                neuf.planche = p.getOrNull()
                neuf.vide = neuf.planche == null
            }
        }
        apres = neuf
    }

    /**
     * Avance d'une image. [tourDImage] : rang de l'image du diaporama, s'il est à l'écran. [possible] dit si
     * un effet peut se construire ici, [pret] s'il est construit.
     */
    fun avancer(
        c: Consigne, son: Son, dt: Float, tourDImage: Int?, emploi: Emploi,
        possible: (Int) -> Boolean, pret: (Int) -> Boolean
    ): Ecrit? {
        relire(c)
        prevoir(c, possible)
        temps += dt
        val frappe = basses >= 0 && son.nombreBasses != basses
        basses = son.nombreBasses
        val tourne = tourDImage != null && tourDImage != tour
        tour = tourDImage ?: 0
        // Un mot sans rien à dessiner laisse sa place au suivant.
        if (apres?.vide == true) {
            rang = apres!!.rang
            apres = null
        }
        val venir = apres
        val la = venir?.planche != null && pret(venir.effet)
        repos = (repos - dt).coerceAtLeast(0f)
        val change = liste.size > 1 || c.effet <= 0
        var entre: Boolean
        val n = ici
        if (n != null) {
            n.age += dt
            if (frappe) n.recues++
            // Les réglages viennent de changer : le nouvel aspect s'applique tout de suite.
            val perime = c.effet > 0 && n.effet != c.effet - 1 && possible(c.effet - 1) ||
                c.mots.police in POLICES.indices && c.mots.police != n.police || n.reste == 0
            entre = perime || c.toujours && if (tourDImage != null) tourne || n.part >= 0f
            else change && frappe && n.recues >= c.mots.toutes && n.age > BREF
            if (!c.toujours && n.part < 0f && (tourne || n.recues >= n.reste || n.age > 12f)) n.part = 0f
            // Le suivant n'est pas prêt : celui-ci s'en va, l'autre entrera dès qu'il le sera.
            if (entre && !la && tourne) n.part = 0f
            if (n.part >= 0f) {
                n.part += dt
                if (n.part > DEPART) {
                    ici = null
                    repos = if (c.toujours) 0f else 2f + tirage.lancer(9_000) / 1_000f
                }
            }
        } else {
            // En apparition occasionnelle, un mot n'entre que sur une basse.
            entre = numero == 0 || c.toujours || repos <= 0f && frappe
        }
        if (entre && la) {
            rang = venir!!.rang
            ici = Montre(
                venir.mot, venir.effet, venir.police, venir.planche!!, tirage.lancer(1 shl 20) / (1 shl 20).toFloat(),
                ++numero, 6 + tirage.lancer(9)
            )
            cle = null
            apres = null
            // Le suivant se prépare aussitôt.
            prevoir(c, possible)
        }
        val m = ici ?: return null
        return Ecrit(m.effet, m.planche).also {
            it.temps = (temps % 3_600.0).toFloat()
            it.age = m.age
            it.sort = m.sort
            it.numero = m.numero
            it.basses[0] = (son.nombreBasses % 1_024).toFloat()
            it.basses[1] = son.depuisBasse.coerceAtMost(60f)
            it.basses[2] = son.forceBasse
            // Les deux rayons les plus graves : la voix n'y descend pas.
            it.basses[3] = maxOf(son.niveau2[0], son.niveau2[1]).coerceIn(0f, 1f)
            it.force = c.force
            it.recues = m.recues
            it.visible = (1f - m.part.coerceAtLeast(0f) / DEPART).coerceIn(0f, 1f)
            it.emploi = emploi
            it.taille = c.mots.taille / 100f
        }
    }

    /** Place le mot sur l'écran. */
    fun surLEcran(e: Ecrit, c: Consigne) {
        e.inverse = c.mots.inverses && e.emploi != Emploi.SCENE
        e.y = when (c.mots.place) {
            PlaceMots.HAUT -> 0.24f
            PlaceMots.MILIEU -> 0.5f
            PlaceMots.BAS -> 0.76f
            PlaceMots.AUTO -> if (c.toujours) 0.5f else HAUTEURS[(e.sort * 2.99f).toInt()]
        }
    }

    /**
     * Pose le mot dans une photo montrée sur un écran de proportions [format], là où le sujet le cache en
     * partie sans l'effacer.
     */
    fun dansLaPhoto(e: Ecrit, c: Consigne, p: Photo, format: Float) {
        val a = p.format
        // Une photo en hauteur est montrée en entier ; les autres remplissent l'écran.
        val entiere = a < format * 0.62f
        val vueX = if (entiere) 0.94f else (format / a).coerceAtMost(1f) * 0.9f
        val vueY = if (entiere) 0.94f else (a / format).coerceAtMost(1f) * 0.9f
        e.placeX = vueX * 0.92f
        e.placeY = vueY * 0.46f
        val derriere = c.mots.profondeur == ProfondeurMots.SUJET
        val neuve = listOf(p.id, e.numero, derriere, c.mots.place, c.mots.taille)
        if (neuve != cle) {
            cle = neuve
            val (y, d) = chercher(e, c.mots.place, derriere, p, vueY)
            endroit = y
            cache = d
        }
        e.y = endroit
        e.derriere = cache
        e.inverse = c.mots.inverses
    }

    /**
     * Glisse le mot derrière la photo, qui rétrécit pour le laisser dépasser. Entre deux mots, [neuf] est vide
     * et la photo garde sa place. Rend ce qu'il faut dessiner sous elle.
     */
    fun derriereLaPhoto(neuf: Ecrit?, c: Consigne, p: Photo, format: Float, dt: Float): Ecrit? {
        val e = neuf ?: dernierDerriere() ?: return null
        e.placeX = 0.90f
        e.placeY = 0.40f
        e.inverse = false
        val em = e.cadratin(format)
        val large = e.planche.large * em / format
        val haut = e.planche.haut * em
        val aspect = p.format.coerceIn(0.62f, maxOf(0.62f, format * 0.98f)) / format
        // La photo entière, aussi haute que possible sans toucher les bords.
        var hauteur = minOf(0.66f, 0.86f / aspect)
        // Le mot dépasse d'un peu plus des deux tiers ; l'ensemble est centré.
        val dehors = 0.70f * haut
        val cotes = minOf(0.55f * large / aspect, hauteur)
        val dessus = when (c.mots.place) {
            PlaceMots.HAUT -> 1f
            PlaceMots.BAS -> -1f
            // De chaque côté : la photo laisse voir le début et la fin du mot, s'il est assez long.
            PlaceMots.MILIEU -> if (cotes > 0.36f) 0f else 1f
            PlaceMots.AUTO -> if (cotes > 0.44f && e.sort > 0.66f) 0f else if (e.sort < 0.30f) -1f else 1f
        }
        if (dessus == 0f) hauteur = cotes
        val marge = ((1f - hauteur - dehors) * 0.5f).coerceAtLeast(0.03f)
        val milieu = 0.5f + dessus * (0.5f - marge - hauteur * 0.5f)
        val carte = rapprocher(0.5f, milieu, hauteur * aspect, hauteur, dt)
        // Le mot monte de derrière la photo, dépasse un peu, puis se pose ; il y redescend en partant.
        val x = ((e.age - 0.08f) / 0.62f).coerceIn(0f, 1f) - 1f
        val fond = -(2.3f * x.pow(3) + 1.3f * x * x) + (1f - e.visible).pow(2)
        val pose = 0.5f - dessus * (0.5f - marge - haut * 0.5f)
        e.x = 0.5f
        e.y = pose + dessus * fond * (dehors + 0.02f) + carte[1] + carte[3] * 0.5f - milieu
        return cacher(e, carte)
    }

    /** La photo reprend tout l'écran, sans à-coup. Rend de quoi la dessiner tant qu'elle grandit. */
    fun remettre(dt: Float): Ecrit? {
        val e = dernierDerriere() ?: return null
        val carte = rapprocher(0.5f, 0.5f, 1f, 1f, dt)
        if (carte[2] > 0.997f && carte[3] > 0.997f) {
            cadre = null
            derriere = null
            return null
        }
        return cacher(e, carte)
    }

    /** Le dernier mot passé derrière la photo, effacé. */
    fun dernierDerriere(): Ecrit? = derriere?.copie()?.also { it.visible = 0f }

    /** Plus de mots à montrer : tout repart de zéro la prochaine fois. */
    fun oublier() {
        source = null
        rang = -1
        ici = null
        apres = null
        numero = 0
        basses = -1
        cadre = null
        derriere = null
        cle = null
    }

    private fun cacher(e: Ecrit, carte: FloatArray): Ecrit {
        e.emploi = Emploi.FOND
        e.carte = carte
        derriere = e
        return e
    }

    /** Rapproche la photo de sa place, comme au bout d'un ressort amorti. Rend son coin et sa taille. */
    private fun rapprocher(x: Float, y: Float, l: Float, h: Float, dt: Float): FloatArray {
        val c = cadre ?: floatArrayOf(0.5f, 0.5f, 1f, 1f, 0f, 0f, 0f, 0f).also { cadre = it }
        val t = dt.coerceIn(0f, 0.05f)
        val but = floatArrayOf(x, y, l, h)
        for (i in 0 until 4) {
            c[4 + i] += (TIRE * TIRE * (but[i] - c[i]) - 2f * TIRE * c[4 + i]) * t
            c[i] += c[4 + i] * t
        }
        return floatArrayOf(c[0] - c[2] / 2, c[1] - c[3] / 2, c[2], c[3])
    }

    companion object {
        /** Secondes que met un mot à s'effacer, et celles qu'il reste au moins. */
        private const val DEPART = 0.45f
        private const val BREF = 0.35f
        private const val TIRE = 5.5f
        private val HAUTEURS = floatArrayOf(0.5f, 0.30f, 0.70f)
        private val FIL = Executors.newSingleThreadExecutor { t ->
            Thread(t, "36Music-lettres").apply { isDaemon = true; priority = Thread.NORM_PRIORITY - 1 }
        }

        /** Titre sans ce qui l'encombre : « Titre (feat. X) [Remix] » devient « Titre ». */
        fun court(titre: String): String {
            val i = titre.indexOfFirst { it == '(' || it == '[' }
            return (if (i > 1) titre.take(i) else titre).trim()
        }

        /** Part du mot que cache le sujet, posé à la hauteur [y]. */
        private fun couvert(e: Ecrit, p: Photo, y: Float): Float {
            val s = p.silhouette
            val em = e.cadratin(p.format)
            var vus = 0
            var dedans = 0
            for (i in 0 until 40) for (j in 0 until 7) {
                val u = e.x + (i / 39f * 2f - 1f) * e.planche.large / 2 * em / p.format
                val v = y + (j / 6f * 2f - 1f) * e.planche.haut / 2 * em
                if (u < 0f || u >= 1f || v < 0f || v >= 1f) continue
                vus++
                if (s.champ[((v * s.hauteur).toInt() * s.largeur + (u * s.largeur).toInt()) * 4] < 0f) dedans++
            }
            return dedans / vus.coerceAtLeast(1).toFloat()
        }

        /** Le meilleur endroit d'une photo pour un mot, et s'il passe derrière le sujet. */
        private fun chercher(
            e: Ecrit, place: PlaceMots, derriere: Boolean, p: Photo, vueY: Float
        ): Pair<Float, Boolean> {
            val jeu = (vueY * 0.5f - e.planche.haut * e.cadratin(p.format) * 0.6f).coerceAtLeast(0f)
            fun a(k: Float) = 0.5f + jeu * k
            val sujet = p.silhouette.longueur > 0f
            val essais = when (place) {
                PlaceMots.HAUT -> floatArrayOf(-0.75f)
                PlaceMots.MILIEU -> floatArrayOf(0f)
                PlaceMots.BAS -> floatArrayOf(0.75f)
                PlaceMots.AUTO ->
                    if (!sujet) return a(floatArrayOf(-0.1f, -0.55f, 0.5f)[(e.sort * 2.99f).toInt()]) to false
                    else floatArrayOf(-0.95f, -0.7f, -0.45f, -0.2f, 0.1f, 0.4f, 0.7f)
            }
            // Derrière : à demi caché, comme une enseigne dans le dos du personnage. Devant : là où il gêne
            // le moins. Le haut de l'image est préféré, à qualité égale.
            val caches = essais.map { couvert(e, p, a(it)) }
            fun mieux(dos: Boolean) = essais.indices.minBy { i ->
                (if (dos) abs(caches[i] - 0.32f) else caches[i]) + 0.04f * (essais[i] + 1f)
            }
            if (derriere && sujet) {
                val i = mieux(true)
                // Un visage en gros plan cacherait tout : le mot passe alors devant.
                if (caches[i] < 0.62f) return a(essais[i]) to true
            }
            return a(essais[mieux(false)]) to false
        }
    }
}
