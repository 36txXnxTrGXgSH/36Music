package com.music36.app.data

/**
 * Lecture et écriture des playlists `.m3u`.
 *
 * Un `.m3u` désigne ses pistes par des chemins de fichiers, alors que 36Music travaille sur des
 * URI SAF : on ne peut donc pas les rapprocher directement. On associe chaque ligne à la piste
 * connue dont le nom de fichier correspond, en départageant les homonymes par la fin du chemin —
 * c'est ce qui distingue `Live/01 Intro.mp3` de `Studio/01 Intro.mp3`.
 */
object M3u {

    /** Au-delà, ce n'est pas une playlist : on ne le charge pas en mémoire. */
    const val TAILLE_MAXIMALE = 8 shl 20

    private val RETOURS = Regex("[\\r\\n]+")

    /**
     * Une entrée du fichier : ses lignes telles qu'elles sont écrites, et le titre reconnu.
     *
     * [uri] est `null` quand la bibliothèque ne connaît pas ce titre : dossier non surveillé, fichier
     * absent, adresse de radio. [chemin] est vide pour des commentaires laissés seuls en fin de fichier.
     */
    data class Entree(
        val commentaires: List<String>, val entete: String?, val chemin: String, val uri: String?
    ) {
        val lignes: List<String> get() = commentaires + listOfNotNull(entete, chemin.ifEmpty { null })
    }

    /** Les pistes par nom de fichier : à calculer une fois pour toutes les playlists d'une analyse. */
    fun index(pistes: List<Piste>): Map<String, List<Piste>> = pistes.groupBy { it.nomFichier.lowercase() }

    /** Les titres reconnus d'un fichier ; [dossier] est le sien, écrit comme [Piste.dossier]. */
    fun resoudre(contenu: String, pistes: List<Piste>, dossier: String = ""): List<String> =
        lire(contenu, index(pistes), dossier).mapNotNull { it.uri }

    fun lire(contenu: String, parNom: Map<String, List<Piste>>, dossier: String = ""): List<Entree> {
        val resultat = mutableListOf<Entree>()
        var commentaires = mutableListOf<String>()
        var entete: String? = null
        fun ranger(chemin: String, uri: String?) {
            resultat += Entree(commentaires, entete, chemin, uri)
            commentaires = mutableListOf()
            entete = null
        }
        // Certains logiciels ouvrent le fichier par une marque invisible, collée au premier chemin.
        contenu.removePrefix("\uFEFF").lineSequence().map { it.trim() }.forEach { ligne ->
            when {
                ligne.isEmpty() || ligne.startsWith("#EXTM3U") || ligne.startsWith("#PLAYLIST:") -> Unit
                ligne.startsWith("#EXTINF") -> entete = ligne
                ligne.startsWith("#") -> commentaires += ligne
                else -> ranger(ligne, reconnaitre(ligne, parNom, dossier))
            }
        }
        if (commentaires.isNotEmpty()) ranger("", null)
        return resultat
    }

    private fun reconnaitre(ligne: String, parNom: Map<String, List<Piste>>, dossier: String): String? {
        val chemin = ligne.replace('\\', '/')
        val nom = chemin.substringAfterLast('/').lowercase()
        // Les chemins « file:///…/Mon%20titre.mp3 » sont écrits comme des adresses.
        val candidats = parNom[nom] ?: parNom[decoderPourcents(nom)] ?: return null
        val choisie = if (candidats.size == 1) candidats.first()
        else {
            // ⚠️ Situé depuis le dossier de la playlist : « Piste 01.flac » tout court désigne la piste
            // posée à côté d'elle, pas celle du premier album venu.
            val complet = situer(dossier, chemin.substringBeforeLast('/', ""))
            candidats.maxByOrNull { partieCommune(it.dossier, complet) } ?: candidats.first()
        }
        return choisie.uri
    }

    /** `../FR` lu depuis `Music/Playlists` : `Music/FR`. Un chemin complet reste tel quel. */
    internal fun situer(dossier: String, relatif: String): String {
        if (relatif.startsWith("/") || ':' in relatif) return relatif
        val segments = dossier.split('/').filter { it.isNotBlank() }.toMutableList()
        for (s in relatif.split('/')) when (s) {
            "", "." -> Unit
            ".." -> segments.removeLastOrNull()
            else -> segments += s
        }
        return segments.joinToString("/")
    }

    /** Les titres que ce fichier demande et que la bibliothèque n'a pas ; une radio n'en est pas un. */
    fun manquantes(entrees: List<Entree>): Int =
        entrees.count { it.uri == null && it.chemin.isNotEmpty() && !it.chemin.startsWith("http", ignoreCase = true) }

    /**
     * Ajoute à [enBase] les titres du fichier arrivés depuis, chacun derrière celui qu'il y suit.
     *
     * ⚠️ Seulement ceux de [nouveaux] : un titre retiré dans l'application, mais que le fichier porte
     * encore faute du droit d'écrire, ne doit pas revenir par là.
     */
    fun completer(enBase: List<String>, duFichier: List<String>, nouveaux: Set<String>): List<String> {
        val presents = enBase.toHashSet()
        val resultat = enBase.toMutableList()
        duFichier.forEachIndexed { i, uri ->
            if (uri !in nouveaux || !presents.add(uri)) return@forEachIndexed
            val rang = (i - 1 downTo 0).firstNotNullOfOrNull { k -> resultat.indexOf(duFichier[k]).takeIf { it >= 0 } }
            resultat.add((rang ?: -1) + 1, uri)
        }
        return resultat
    }

    /** « %20 » devient une espace ; un « 100% » qui n'est pas un code reste tel quel. */
    private fun decoderPourcents(texte: String): String = if ('%' !in texte) texte else runCatching {
        java.net.URLDecoder.decode(texte.replace("+", "%2B"), "UTF-8").lowercase()
    }.getOrDefault(texte)

    /** Nombre de segments communs, en partant de la fin des deux chemins. */
    fun partieCommune(a: String, b: String): Int {
        val ga = a.replace('\\', '/').split('/').filter { it.isNotBlank() }.asReversed()
        val gb = b.replace('\\', '/').split('/').filter { it.isNotBlank() }.asReversed()
        var n = 0
        while (n < ga.size && n < gb.size && ga[n].equals(gb[n], ignoreCase = true)) n++
        return n
    }

    /**
     * Écrit une playlist au format `#EXTM3U`, avec durées et titres.
     *
     * ⚠️ **Le format est toujours réécrit en entier**, quel qu'ait été celui du fichier
     * d'origine : une liste de chemins nus, un fichier sans en-tête ou avec des antislashs
     * ressort normalisée. C'est voulu — un fichier à moitié conforme se relit mal, chez nous
     * comme chez les autres lecteurs.
     *
     * [chemin] décide de la façon de désigner chaque piste ; par défaut le chemin lisible du
     * dossier, qui convient à un export posé à côté de la musique. Pour remettre à jour un `.m3u`
     * à sa place, voir [reecrire].
     */
    fun ecrire(
        nom: String,
        pistes: List<Piste>,
        chemin: (Piste) -> String = { "${it.dossier}/${it.nomFichier}" }
    ): String = buildString {
        entamer(nom)
        for (piste in pistes) lignesDe(piste, chemin(piste)).forEach(::appendLine)
    }

    /**
     * Remet à jour un fichier existant **sans perdre ce que 36Music ne connaît pas**.
     *
     * ⚠️ Jusqu'à la 7.1, seuls les titres de la bibliothèque étaient écrits : ajouter un morceau
     * effaçait du fichier les titres d'un dossier non surveillé, les radios et les remarques. Ces lignes
     * restent désormais derrière le titre qu'elles suivaient ; s'il est parti, derrière le précédent.
     *
     * [ancien] est le fichier tel qu'il est, [uris] ce que la playlist contient maintenant, et [lignes]
     * ce qui s'écrit pour chacun. Les lignes [intactes] désignent un fichier d'un dossier non surveillé, reconnu
     * par son seul nom : « Piste 01.mp3 » est peut-être une autre chanson, et leur chemin ne se change pas.
     */
    fun reecrire(
        nom: String, ancien: List<Entree>, uris: List<String>, intactes: (Entree) -> Boolean = { false },
        lignes: (String) -> List<String>
    ): String {
        val restantes = uris.groupingBy { it }.eachCount().toMutableMap()
        val tete = mutableListOf<String>()
        val avant = HashMap<String, ArrayDeque<List<String>>>()
        val telles = HashMap<String, ArrayDeque<List<String>?>>()
        val apres = HashMap<String, ArrayDeque<List<String>>>()
        var suite = tete
        for (entree in ancien) {
            val uri = entree.uri
            if (uri == null) {
                suite += entree.lignes
            } else if ((restantes[uri] ?: 0) > 0) {
                restantes[uri] = restantes.getValue(uri) - 1
                suite = mutableListOf()
                avant.getOrPut(uri, ::ArrayDeque).addLast(entree.commentaires)
                telles.getOrPut(uri, ::ArrayDeque)
                    .addLast(if (intactes(entree)) listOfNotNull(entree.entete, entree.chemin) else null)
                apres.getOrPut(uri, ::ArrayDeque).addLast(suite)
            } else {
                // Le titre part avec ce qui le décrit ; une remarque écrite à la main, elle, reste.
                suite += entree.commentaires.filterNot { it.startsWith("#EXT") }
            }
        }
        return buildString {
            entamer(nom)
            tete.forEach(::appendLine)
            for (uri in uris) {
                avant[uri]?.removeFirstOrNull()?.forEach(::appendLine)
                (telles[uri]?.removeFirstOrNull() ?: lignes(uri)).forEach(::appendLine)
                apres[uri]?.removeFirstOrNull()?.forEach(::appendLine)
            }
        }
    }

    /** Ce qui s'écrit pour une piste : sa durée et son titre, puis son chemin. */
    fun lignesDe(piste: Piste, chemin: String): List<String> = listOf(
        "#EXTINF:${piste.duree / 1000},${piste.artisteAffiche} - ${piste.titre}".replace(RETOURS, " "),
        cheminSur(chemin)
    )

    /**
     * Un fichier nommé « #1 Crush.flac » passerait pour un commentaire, et l'espace qui ouvre un nom se perdrait
     * à la relecture : « ./ » les protège.
     */
    fun cheminSur(chemin: String): String =
        if (chemin.startsWith("#") || chemin.firstOrNull()?.isWhitespace() == true) "./$chemin" else chemin

    private fun StringBuilder.entamer(nom: String) {
        appendLine("#EXTM3U")
        appendLine("#PLAYLIST:${nom.replace(RETOURS, " ")}")
    }
}
