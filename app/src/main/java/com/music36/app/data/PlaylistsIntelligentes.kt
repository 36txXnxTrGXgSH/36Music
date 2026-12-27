package com.music36.app.data

import org.json.JSONArray
import org.json.JSONObject

/**
 * Les playlists intelligentes : des critères combinables, réévalués à chaque changement de la
 * bibliothèque, des écoutes, des favoris ou des notes.
 *
 * ⚠️ **Le format enregistré est celui de 36MusicPC** (`SmartRules`, en JSON) : mêmes noms de
 * champs, mêmes opérateurs, mêmes ordres. Une playlist intelligente pourra donc passer d'une
 * application à l'autre telle quelle, le jour où une synchronisation existera. Ne renommer aucune
 * [cle] : voir `docs/SYNCHRONISATION.md`.
 */
enum class ChampRegle(
    val cle: String,
    val libelle: String,
    val nature: NatureChamp,
    /** Faux pour ce que seule l'application PC sait mesurer : lu et conservé, jamais proposé. */
    val disponible: Boolean = true
) {
    TITRE("title", "Titre", NatureChamp.TEXTE),
    ARTISTE("artist", "Artiste", NatureChamp.TEXTE),
    ALBUM("album", "Album", NatureChamp.TEXTE),
    GENRE("genre", "Genre", NatureChamp.TEXTE),
    FORMAT("codec", "Format", NatureChamp.TEXTE),
    CHEMIN("path", "Dossier", NatureChamp.TEXTE),
    ANNEE("year", "Année", NatureChamp.NOMBRE),
    DUREE("minutes", "Durée (min)", NatureChamp.NOMBRE),
    ECOUTES("plays", "Écoutes", NatureChamp.NOMBRE),
    PASSAGES("skips", "Passages", NatureChamp.NOMBRE, disponible = false),
    NOTE("rating", "Note", NatureChamp.NOMBRE),
    AJOUT("added_days", "Ajouté il y a (jours)", NatureChamp.NOMBRE),
    DERNIERE_ECOUTE("played_days", "Écouté il y a (jours)", NatureChamp.NOMBRE),
    FREQUENCE("sample_rate", "Fréquence (Hz)", NatureChamp.NOMBRE),
    TEMPO("bpm", "Tempo (BPM)", NatureChamp.NOMBRE, disponible = false),
    ENERGIE("energy", "Énergie", NatureChamp.NOMBRE, disponible = false),
    FAVORI("favorite", "Favori", NatureChamp.OUI_NON),
    SANS_PERTE("lossless", "Sans perte", NatureChamp.OUI_NON);
}

enum class NatureChamp { TEXTE, NOMBRE, OUI_NON }

enum class OperateurRegle(val cle: String, val libelle: String) {
    CONTIENT("contains", "contient"),
    NE_CONTIENT_PAS("not_contains", "ne contient pas"),
    EST("is", "est"),
    N_EST_PAS("is_not", "n'est pas"),
    SUPERIEUR("greater", "supérieur à"),
    INFERIEUR("less", "inférieur à");

    /** Les nombres se comparent par un signe : « Écoutes supérieur à 2 » sonne faux. */
    fun signe(champ: ChampRegle): String =
        if (champ.nature != NatureChamp.NOMBRE) libelle else when (this) {
            SUPERIEUR -> ">"
            INFERIEUR -> "<"
            EST, CONTIENT -> "="
            N_EST_PAS, NE_CONTIENT_PAS -> "≠"
        }

    companion object {
        /** Ceux qui ont un sens pour ce champ : « favori supérieur à » n'en a aucun. */
        fun pour(nature: NatureChamp): List<OperateurRegle> = when (nature) {
            NatureChamp.TEXTE -> listOf(CONTIENT, NE_CONTIENT_PAS, EST, N_EST_PAS)
            NatureChamp.NOMBRE -> listOf(SUPERIEUR, INFERIEUR, EST, N_EST_PAS)
            NatureChamp.OUI_NON -> listOf(EST)
        }
    }
}

enum class OrdreIntelligent(val cle: String, val libelle: String) {
    ARTISTE("artist", "Artiste et album"),
    AJOUTES_RECEMMENT("recently_added", "Ajoutés récemment"),
    PLUS_ECOUTES("most_played", "Les plus écoutés"),
    MOINS_ECOUTES("least_played", "Les moins écoutés"),
    MIEUX_NOTES("best_rated", "Les mieux notés"),
    HASARD("random", "Au hasard")
}

data class Regle(val champ: ChampRegle, val operateur: OperateurRegle, val valeur: String) {
    /** « Note > 3 », « Artiste contient neoni » : la règle telle qu'on la lit dans l'éditeur. */
    val lisible: String get() = "${champ.libelle} ${operateur.signe(champ)} ${valeur.ifBlank { "…" }}"
}

/** Ce que les règles ont besoin de savoir en plus des pistes. */
data class ContexteRegles(
    val statistiques: Map<String, Statistique> = emptyMap(),
    val favoris: Set<String> = emptySet(),
    val notes: Map<String, Int> = emptyMap(),
    val maintenant: Long = System.currentTimeMillis(),
    /** Fixe l'ordre « au hasard » : il change chaque jour, pas à chaque battement de l'écran. */
    val graine: Long = maintenant / JOUR
) {
    companion object {
        const val JOUR = 86_400_000L
    }
}

data class ReglesIntelligentes(
    /** Vrai : toutes les règles ; faux : au moins une. */
    val toutes: Boolean = true,
    val regles: List<Regle> = emptyList(),
    val limite: Int? = null,
    val ordre: OrdreIntelligent = OrdreIntelligent.ARTISTE
) {
    fun evaluer(pistes: List<Piste>, contexte: ContexteRegles): List<Piste> {
        val preparees = regles.map { RegleEvaluable(it) }
        val retenues = pistes.filter { piste ->
            preparees.isEmpty() ||
                if (toutes) preparees.all { it.accepte(piste, contexte) }
                else preparees.any { it.accepte(piste, contexte) }
        }
        fun ecoutes(p: Piste) = contexte.statistiques[p.uri]?.lectures ?: 0
        val rangees = when (ordre) {
            OrdreIntelligent.ARTISTE -> retenues.sortedWith(
                compareBy<Piste, String>(ORDRE_ALPHABETIQUE) {
                    it.artisteAlbum.ifBlank { it.artisteAffiche }
                }.thenBy { it.annee }
                    .thenBy(ORDRE_ALPHABETIQUE) { it.album }
                    .thenBy { it.disque }
                    .thenBy { it.numeroPiste }
            )
            OrdreIntelligent.AJOUTES_RECEMMENT -> retenues.sortedByDescending { it.dateAjout }
            OrdreIntelligent.PLUS_ECOUTES -> retenues.sortedByDescending(::ecoutes)
            OrdreIntelligent.MOINS_ECOUTES -> retenues.sortedWith(
                compareBy<Piste>(::ecoutes)
                    .thenBy { contexte.statistiques[it.uri]?.derniereLecture ?: 0L }
            )
            OrdreIntelligent.MIEUX_NOTES -> retenues.sortedWith(
                compareByDescending<Piste> { contexte.notes[it.uri] ?: 0 }
                    .thenByDescending(::ecoutes)
            )
            OrdreIntelligent.HASARD ->
                retenues.sortedBy { it.uri }.shuffled(kotlin.random.Random(contexte.graine))
        }
        return limite?.let { rangees.take(it) } ?: rangees
    }

    fun enTexte(): String = JSONObject().apply {
        put("match_all", toutes)
        put("rules", JSONArray().also { liste ->
            regles.forEach {
                liste.put(
                    JSONObject()
                        .put("field", it.champ.cle)
                        .put("op", it.operateur.cle)
                        .put("value", it.valeur)
                )
            }
        })
        put("limit", limite ?: JSONObject.NULL)
        put("order", ordre.cle)
    }.toString()

    /** Une phrase pour le menu : « Note supérieur à 3 · 50 titres au plus ». */
    fun resume(): String = listOfNotNull(
        when (regles.size) {
            0 -> "Aucune règle : toute la bibliothèque"
            1 -> regles.first().lisible
            else -> "${regles.size} règles, " + if (toutes) "toutes remplies" else "une suffit"
        },
        limite?.let { "$it titres au plus" }
    ).joinToString(" · ")

    companion object {
        /**
         * Relit des règles enregistrées, ou `null` si le texte n'en est pas.
         *
         * ⚠️ Une règle inconnue — écrite par une version plus récente — fait échouer la lecture
         * entière plutôt que d'être ignorée : une playlist à laquelle il manque un critère
         * contient trop de titres, et rien à l'écran ne le dirait.
         */
        fun depuis(texte: String?): ReglesIntelligentes? = runCatching {
            if (texte.isNullOrBlank()) return null
            val objet = JSONObject(texte)
            val liste = objet.optJSONArray("rules") ?: JSONArray()
            ReglesIntelligentes(
                toutes = objet.optBoolean("match_all", false),
                regles = (0 until liste.length()).map { i ->
                    val r = liste.getJSONObject(i)
                    Regle(
                        ChampRegle.entries.first { it.cle == r.getString("field") },
                        OperateurRegle.entries.first { it.cle == r.getString("op") },
                        r.getString("value")
                    )
                },
                limite = if (objet.isNull("limit")) null else objet.getInt("limit"),
                ordre = objet.optString("order", "artist").let { cle ->
                    OrdreIntelligent.entries.first { it.cle == cle }
                }
            )
        }.getOrNull()
    }
}

/** Une règle dont la valeur n'est préparée qu'une fois, puis confrontée à toute la bibliothèque. */
private class RegleEvaluable(private val regle: Regle) {
    private val voulu = normaliser(regle.valeur.trim())
    private val nombre = regle.valeur.trim().replace(',', '.').toDoubleOrNull()
    private val oui = voulu !in setOf("non", "faux", "0", "no")
    private val negation = regle.operateur == OperateurRegle.N_EST_PAS ||
        regle.operateur == OperateurRegle.NE_CONTIENT_PAS

    fun accepte(p: Piste, c: ContexteRegles): Boolean = when (regle.champ) {
        ChampRegle.TITRE -> texte(p.titre)
        ChampRegle.ARTISTE -> artiste(p)
        ChampRegle.ALBUM -> texte(p.album)
        ChampRegle.GENRE -> texte(p.genre)
        ChampRegle.FORMAT -> texte(p.format)
        ChampRegle.CHEMIN -> texte("${p.dossier}/${p.nomFichier}")
        ChampRegle.ANNEE -> nombre(p.annee.takeIf { it > 0 }?.toDouble())
        ChampRegle.DUREE -> nombre(p.duree / 60_000.0)
        ChampRegle.ECOUTES -> nombre((c.statistiques[p.uri]?.lectures ?: 0).toDouble())
        ChampRegle.NOTE -> nombre((c.notes[p.uri] ?: 0).toDouble())
        ChampRegle.AJOUT -> nombre(jours(p.dateAjout, c))
        // Un titre jamais écouté compte comme très ancien, sans quoi « pas écouté depuis trois
        // mois » écarterait justement ceux qu'on n'a jamais lancés.
        ChampRegle.DERNIERE_ECOUTE -> nombre(
            c.statistiques[p.uri]?.derniereLecture?.takeIf { it > 0 }?.let { jours(it, c) } ?: 1e6
        )
        ChampRegle.FREQUENCE -> nombre(p.echantillonnage.takeIf { it > 0 }?.toDouble())
        ChampRegle.FAVORI -> drapeau(p.uri in c.favoris)
        ChampRegle.SANS_PERTE -> drapeau(p.sansPerte)
        // Mesurés par l'application PC seulement : une information inconnue ne satisfait que
        // les négations.
        ChampRegle.PASSAGES, ChampRegle.TEMPO, ChampRegle.ENERGIE -> negation
    }

    private fun jours(quand: Long, c: ContexteRegles): Double =
        (c.maintenant - quand).coerceAtLeast(0) / ContexteRegles.JOUR.toDouble()

    private fun texte(brut: String): Boolean {
        val t = normaliser(brut)
        return when (regle.operateur) {
            OperateurRegle.CONTIENT -> voulu in t
            OperateurRegle.NE_CONTIENT_PAS -> voulu !in t
            OperateurRegle.EST -> t == voulu
            OperateurRegle.N_EST_PAS -> t != voulu
            OperateurRegle.SUPERIEUR -> t > voulu
            OperateurRegle.INFERIEUR -> t < voulu
        }
    }

    /** « Est » vaut pour l'artiste du titre **ou** celui de l'album : un duo reste chez lui. */
    private fun artiste(p: Piste): Boolean = when (regle.operateur) {
        OperateurRegle.EST ->
            normaliser(p.artisteAffiche) == voulu || normaliser(p.artisteAlbum) == voulu
        OperateurRegle.N_EST_PAS ->
            normaliser(p.artisteAffiche) != voulu && normaliser(p.artisteAlbum) != voulu
        else -> texte("${p.artisteAffiche} ${p.artisteAlbum}")
    }

    private fun nombre(v: Double?): Boolean {
        if (v == null) return negation
        val w = nombre ?: return false
        return when (regle.operateur) {
            OperateurRegle.CONTIENT, OperateurRegle.EST -> kotlin.math.abs(v - w) < 0.5
            OperateurRegle.NE_CONTIENT_PAS, OperateurRegle.N_EST_PAS -> kotlin.math.abs(v - w) >= 0.5
            OperateurRegle.SUPERIEUR -> v > w
            OperateurRegle.INFERIEUR -> v < w
        }
    }

    private fun drapeau(v: Boolean): Boolean = if (negation) v != oui else v == oui
}

/** Une playlist intelligente toute prête : la molette n'a qu'à la choisir. */
data class ModeleIntelligent(val nom: String, val detail: String, val regles: ReglesIntelligentes)

val MODELES_INTELLIGENTS: List<ModeleIntelligent> = listOf(
    ModeleIntelligent(
        "Mes mieux notés", "Quatre et cinq étoiles",
        ReglesIntelligentes(
            regles = listOf(Regle(ChampRegle.NOTE, OperateurRegle.SUPERIEUR, "3")),
            ordre = OrdreIntelligent.MIEUX_NOTES
        )
    ),
    ModeleIntelligent(
        "Ajoutés ce mois-ci", "Les trente derniers jours, le plus récent en tête",
        ReglesIntelligentes(
            regles = listOf(Regle(ChampRegle.AJOUT, OperateurRegle.INFERIEUR, "30")),
            ordre = OrdreIntelligent.AJOUTES_RECEMMENT
        )
    ),
    ModeleIntelligent(
        "Jamais écoutés", "Ce que vous n'avez encore jamais lancé",
        ReglesIntelligentes(
            regles = listOf(Regle(ChampRegle.ECOUTES, OperateurRegle.EST, "0"))
        )
    ),
    ModeleIntelligent(
        "À redécouvrir", "Écoutés au moins trois fois, plus depuis trois mois",
        ReglesIntelligentes(
            regles = listOf(
                Regle(ChampRegle.ECOUTES, OperateurRegle.SUPERIEUR, "2"),
                Regle(ChampRegle.DERNIERE_ECOUTE, OperateurRegle.SUPERIEUR, "90")
            ),
            ordre = OrdreIntelligent.PLUS_ECOUTES
        )
    ),
    ModeleIntelligent(
        "Surprise du jour", "Cinquante titres au hasard, renouvelés chaque jour",
        ReglesIntelligentes(limite = 50, ordre = OrdreIntelligent.HASARD)
    ),
    ModeleIntelligent(
        "Favoris sans perte", "Vos favoris en FLAC, ALAC ou WAV",
        ReglesIntelligentes(
            regles = listOf(
                Regle(ChampRegle.FAVORI, OperateurRegle.EST, "oui"),
                Regle(ChampRegle.SANS_PERTE, OperateurRegle.EST, "oui")
            )
        )
    )
)

/**
 * Les valeurs qu'on propose pour un champ, à choisir à la molette.
 *
 * ⚠️ C'est ce qui évite d'écrire : les artistes, genres et dossiers viennent de la bibliothèque,
 * donc une règle ne peut pas porter une faute de frappe. Un titre, lui, se saisit au clavier.
 */
fun valeursProposees(champ: ChampRegle, pistes: List<Piste>): List<String> {
    fun textes(lire: (Piste) -> String) = pistes.map(lire).filter { it.isNotBlank() }
        .distinct().sortedWith(ORDRE_ALPHABETIQUE)
    return when (champ) {
        ChampRegle.TITRE -> emptyList()
        ChampRegle.ARTISTE -> textes { it.artisteAffiche }
        ChampRegle.ALBUM -> textes { it.album }
        ChampRegle.GENRE -> textes { it.genre }
        ChampRegle.FORMAT -> textes { it.format }
        ChampRegle.CHEMIN -> textes { it.dossier }
        ChampRegle.ANNEE -> pistes.map { it.annee }.filter { it > 0 }.distinct()
            .sortedDescending().map { it.toString() }
        ChampRegle.FREQUENCE -> pistes.map { it.echantillonnage }.filter { it > 0 }.distinct()
            .sorted().map { it.toString() }
        ChampRegle.NOTE -> (0..5).map { it.toString() }
        ChampRegle.DUREE -> listOf(1, 2, 3, 4, 5, 7, 10, 15, 20, 30, 45, 60).map { it.toString() }
        ChampRegle.ECOUTES -> listOf(0, 1, 2, 3, 5, 10, 20, 50, 100).map { it.toString() }
        ChampRegle.AJOUT, ChampRegle.DERNIERE_ECOUTE ->
            listOf(1, 3, 7, 14, 30, 60, 90, 180, 365, 730).map { it.toString() }
        ChampRegle.FAVORI, ChampRegle.SANS_PERTE -> listOf("oui", "non")
        ChampRegle.PASSAGES, ChampRegle.TEMPO, ChampRegle.ENERGIE -> emptyList()
    }
}

/** « ★★★☆☆ », ou une chaîne vide quand le titre n'est pas noté. */
fun etoiles(note: Int): String =
    if (note <= 0) "" else "★".repeat(note.coerceAtMost(5)) + "☆".repeat(5 - note.coerceAtMost(5))
