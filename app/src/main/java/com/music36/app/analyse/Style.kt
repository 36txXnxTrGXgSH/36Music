package com.music36.app.analyse

import kotlin.math.exp

/**
 * Le style d'un morceau : il décide de ce que l'on écoute d'abord et de la souplesse des mouvements.
 *
 * ⚠️ Rangs enregistrés dans les cartes : ajouter à la fin.
 */
enum class Style(
    val nom: String,
    /** Vitesse à laquelle retombe un coup : sèche sur une boîte à rythmes, longue sur un orchestre. */
    private val chute: Float,
    /** Secondes que met un coup à atteindre son plus fort. */
    private val montee: Float,
    /** Part laissée aux grands mouvements d'intensité plutôt qu'aux coups, de 0 à 1. */
    val souffle: Float
) {
    /** Rien de tranché : chanson, pop, variété. */
    POP("Pop et variété", 5f, 0f, 0.3f),
    ELECTRONIQUE("Électronique", 5.6f, 0f, 0.15f),
    ROCK("Rock et métal", 5.4f, 0f, 0.2f),
    RAP("Rap et R&B", 5f, 0f, 0.2f),
    ACOUSTIQUE("Acoustique et jazz", 3.6f, 0.03f, 0.6f),
    ORCHESTRE("Orchestre", 2.6f, 0.09f, 1f),
    AMBIANCE("Ambiance", 2f, 0.25f, 1f);

    /** Enveloppe d'un coup reçu il y a [depuis] secondes : elle monte, puis retombe. */
    fun enveloppe(depuis: Float): Float =
        if (depuis < montee) (depuis / montee).coerceAtLeast(0.15f) else exp(-(depuis - montee) * chute)

    companion object {
        // Le premier mot reconnu l'emporte : du plus précis au plus vague.
        private val MOTS = listOf(
            AMBIANCE to listOf("ambient", "ambiance", "drone", "new age", "relax", "meditation", "sleep"),
            ORCHESTRE to listOf(
                "classi", "orchest", "symph", "opera", "opéra", "baroque", "soundtrack", "score", "film",
                "epic", "trailer"
            ),
            RAP to listOf(
                "hip hop", "hip-hop", "hiphop", "rap", "trap", "r&b", "rnb", "drill", "soul", "funk", "reggae"
            ),
            ELECTRONIQUE to listOf(
                "electro", "électro", "edm", "house", "techno", "trance", "dubstep", "drum", "bass", "dance",
                "hardstyle", "garage", "synth", "idm", "breakbeat", "phonk"
            ),
            ROCK to listOf("metal", "métal", "rock", "punk", "grunge", "hardcore", "emo"),
            ACOUSTIQUE to listOf(
                "acousti", "folk", "jazz", "blues", "piano", "guitar", "country", "singer", "bossa", "celt"
            ),
            POP to listOf("pop", "chanson", "variété", "variete", "disco", "schlager")
        )

        /** Le style d'une étiquette de genre, si elle dit quelque chose. */
        fun deLEtiquette(genre: String): Style? {
            val g = genre.lowercase()
            return MOTS.firstOrNull { (_, mots) -> mots.any { it in g } }?.first
        }

        // Dans l'ordre des champs de [Traits], puis une constante. Poids appris par 36MusicPC sur 73 morceaux.
        private val POIDS = listOf(
            POP to floatArrayOf(3.658f, -0.001f, 1.110f, 4.933f, -0.353f, -1.771f, 1.513f, 5.016f, -0.821f, -4.248f),
            ELECTRONIQUE to
                floatArrayOf(-0.337f, -0.019f, 3.871f, -3.421f, -0.106f, 10.604f, -4.217f, 92.563f, 3.154f, 3.031f),
            ROCK to
                floatArrayOf(0.040f, 0.007f, -1.615f, -1.815f, 1.131f, 5.085f, 1.857f, -184.641f, 15.896f, -5.805f),
            RAP to floatArrayOf(-0.351f, 0.006f, 6.604f, 0.799f, 19.475f, 6.562f, 3.182f, 121.441f, 0.868f, -6.369f),
            ACOUSTIQUE to
                floatArrayOf(0.429f, 0.003f, -11.501f, -5.233f, -13.846f, -10.832f, 0.960f, 20.096f, -9.809f, 4.136f),
            ORCHESTRE to
                floatArrayOf(-3.439f, 0.004f, 1.531f, 4.737f, -6.302f, -9.648f, -3.295f, -54.474f, -9.289f, 9.254f)
        )

        /**
         * Le style deviné au son, quand l'étiquette ne dit rien.
         *
         * Deux morceaux sur trois sont bien rangés ; les erreurs restent entre voisins, qui bougent presque
         * pareil. Un choix serré donne donc « Pop ».
         */
        fun deviner(t: Traits): Style {
            val x = floatArrayOf(t.confiance, t.batterie, t.basse, t.ecart, t.grain, t.air, t.voix, t.agitation, t.niveau)
            val notes = POIDS.map { (s, p) ->
                var n = p[9]
                for (i in x.indices) n += p[i] * x[i]
                s to n
            }.sortedByDescending { it.second }
            val (style, premiere) = notes[0]
            return when {
                // Un orchestre sans pulsation ni aigus : une nappe.
                style == ORCHESTRE -> if (t.confiance < 0.3f && t.air < -0.25f) AMBIANCE else ORCHESTRE
                style == ACOUSTIQUE -> style
                premiere - notes[1].second < 0.25f -> POP
                else -> style
            }
        }
    }
}

/** Ce que l'on mesure sur le morceau entier pour deviner son style. */
class Traits(
    /** Confiance dans le tempo, de 0 à 1. */
    val confiance: Float,
    /** Coups de batterie par minute. */
    val batterie: Float,
    /** Écart entre l'extrême grave et le reste. */
    val basse: Float,
    /** Écart entre passages forts et doux. */
    val ecart: Float,
    /** Part de bruit tenu dans les médiums : guitares saturées. */
    val grain: Float,
    /** Part des aigus. */
    val air: Float,
    /** Présence moyenne de la voix. */
    val voix: Float,
    /** Agitation des aigus d'une trame à l'autre. */
    val agitation: Float,
    /** Niveau moyen des passages audibles. */
    val niveau: Float
)
