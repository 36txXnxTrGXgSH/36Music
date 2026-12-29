package com.music36.app.visuels

import com.music36.app.analyse.DROP
import com.music36.app.analyse.GROSSE_CAISSE
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.exp

/** Lieux traversés. ⚠️ Le rang est lu par les shaders. */
enum class Lieu { CAMPAGNE, PARADIS, VILLE, SOMBRE, GOTHIQUE }

/** Le ciel et le lieu à un instant. */
class Ciel {
    /** 0 à minuit, 0,5 à midi. */
    var heure = 0.5f
    var nuages = 0.15f
    var pluie = 0f
    var eclair = 0
    /** Secondes depuis le dernier éclair. */
    var depuisEclair = 60f
    /** Sol mouillé : il sèche lentement après la pluie. */
    var mouille = 0f
    var de = Lieu.CAMPAGNE
    var vers = Lieu.CAMPAGNE
    /** Secondes avant d'entrer dans [vers] ; négatif une fois dedans. */
    var frontiere = -30f

    fun copier(c: Ciel): Ciel {
        heure = c.heure; nuages = c.nuages; pluie = c.pluie; eclair = c.eclair
        depuisEclair = c.depuisEclair; mouille = c.mouille; de = c.de; vers = c.vers
        frontiere = c.frontiere
        return this
    }

    /** Huit nombres, comme les shaders les attendent. */
    fun ranger(u: FloatArray, ou: Int) {
        u[ou] = heure; u[ou + 1] = nuages; u[ou + 2] = pluie
        u[ou + 3] = Math.floorMod(eclair, 256) + (depuisEclair / 64f).coerceAtMost(0.99f)
        u[ou + 4] = de.ordinal.toFloat(); u[ou + 5] = vers.ordinal.toFloat()
        u[ou + 6] = frontiere.coerceAtLeast(-60f); u[ou + 7] = mouille
    }

    /** Hauteur du soleil : −1 à minuit, 1 à midi. */
    val haut: Float get() = -cos(heure * 2f * PI.toFloat())

    /** 0 la nuit, 1 le jour. */
    val jour: Float get() {
        val t = ((haut + 0.22f) / 0.5f).coerceIn(0f, 1f)
        return t * t * (3f - 2f * t)
    }

    /** Lueur du matin et du soir ; un ciel couvert l'éteint. */
    val crepuscule: Float get() {
        val h = haut - 0.04f
        return exp(-h * h * 8f) * (1f - 0.8f * nuages)
    }

    /** Lueur de l'éclair : vive, brève, jamais blanche. */
    val lueur: Float get() {
        val t = depuisEclair
        return if (t > 0.7f) 0f else exp(-t * 7f) * if (t >= 0.08f && t < 0.13f) 0.35f else 1f
    }
}

/**
 * Fait passer les heures, le temps et les lieux, sans jamais de saut. Le style de la musique en décide.
 */
class Climat {
    private var ciel: Ciel? = null
    private var fort = 0f
    private var mineur = 0f
    private var bruit = 0f
    private var a = 0.0
    private var passage = 0
    private val vise = FloatArray(3)
    private var reste = 0f
    private var sejour = 0f
    private var frappesDrop = 0
    private var frappesCaisse = 0
    private var des = 1L

    private fun lancer(): Float {
        des = des * 0x5851F42D4C957F2DL + 0x14057B7EF767814FL
        return (((des xor (des ushr 29)) ushr 33) and 0xFFFF) / 65_536f
    }

    private fun tirer(chances: FloatArray, sauf: Int): Int {
        var somme = 0f
        for (i in chances.indices) if (i != sauf) somme += chances[i]
        var k = lancer() * somme
        for (i in chances.indices) {
            if (i != sauf) k -= chances[i]
            if (k < 0f) return i
        }
        return if (sauf == 0) 1 else 0
    }

    fun avancer(e: Instant): Ciel {
        // En pause, le temps des animations s'arrête : le ciel aussi.
        val dt = (e.temps - a).coerceIn(0.0, 0.25).toFloat()
        a = e.temps
        val lent = 1f - exp(-dt / 6f)
        fort += (e.son.energie - fort) * lent
        bruit += (e.son.bruit - bruit) * lent
        mineur += ((if (e.son.tonalite >= 12) 1f else 0f) - mineur) * lent
        val gout = goutDe(e.genre) ?: Gout(
            emptyList(),
            floatArrayOf(
                0.5f + (1f - mineur) + 0.6f * (1f - fort), 0.3f + 1.6f * (1f - mineur),
                0.7f + 1.2f * fort, 0.2f + mineur + 0.5f * fort, 0.2f + mineur + bruit
            ),
            floatArrayOf(
                0.4f + 2f * (1f - mineur), 0.6f + 0.6f * mineur,
                0.4f + 0.9f * mineur, 0.1f + 1.6f * fort * fort
            )
        )
        val c = ciel ?: run {
            des = (e.graine * 1e6f).toLong() + 1
            val lieu = Lieu.entries[tirer(gout.lieux, -1)]
            sejour = 26f
            // Le premier voyage commence en fin d'après-midi : la nuit suit bientôt.
            Ciel().apply { heure = 0.64f; de = lieu; vers = lieu; frontiere = -1f }.also { ciel = it }
        }
        c.heure = (c.heure + dt / JOURNEE) % 1f
        val tourne = e.moment.passage != passage
        passage = e.moment.passage
        // La météo change avec les parties du morceau, sinon au bout d'une minute.
        reste -= dt
        if (reste <= 0f || (tourne && reste < 26f)) {
            TEMPS[tirer(gout.meteo, -1)].copyInto(vise)
            reste = 42f + 24f * lancer()
        }
        c.nuages += (vise[0] - c.nuages) * (1f - exp(-dt / 5f))
        // Il ne pleut que sous les nuages.
        val tombe = vise[1] * ((c.nuages - 0.45f) * 4f).coerceIn(0f, 1f)
        c.pluie += (tombe - c.pluie) * (1f - exp(-dt / 3.5f))
        c.mouille = (if (c.pluie > 0.15f) c.mouille + dt / 7f else c.mouille - dt / 28f).coerceIn(0f, 1f)
        // Les éclairs tombent sur les coups forts, jamais plus d'un par seconde.
        val drop = e.son.nombreFrappes[DROP] != frappesDrop
        val caisse = e.son.nombreFrappes[GROSSE_CAISSE] != frappesCaisse
        frappesDrop = e.son.nombreFrappes[DROP]
        frappesCaisse = e.son.nombreFrappes[GROSSE_CAISSE]
        c.depuisEclair = (c.depuisEclair + dt).coerceAtMost(60f)
        if (vise[2] > 0.5f && c.nuages > 0.75f && c.depuisEclair > 1.4f) {
            val chance = lancer()
            if (drop || (caisse && chance < 0.2f) || c.depuisEclair > 9f + 5f * chance) {
                c.eclair++
                c.depuisEclair = 0f
            }
        }
        // Le lieu suivant s'annonce au loin, puis on y entre.
        c.frontiere = (c.frontiere - dt).coerceAtLeast(-600f)
        if (c.frontiere < -sejour && (tourne || c.frontiere < -sejour - 18f)) {
            c.de = c.vers
            c.vers = Lieu.entries[tirer(gout.lieux, c.de.ordinal)]
            c.frontiere = ANNONCE
            sejour = 20f + 10f * lancer()
        }
        return c
    }

    private class Gout(val mots: List<String>, val lieux: FloatArray, val meteo: FloatArray)

    companion object {
        /** Secondes d'une journée entière. */
        private const val JOURNEE = 200f

        /** Un nouveau lieu paraît à l'horizon ce temps avant qu'on y entre. */
        const val ANNONCE = 14f

        /** Nuages, pluie et orage de chaque temps : soleil, gris, pluie, orage. */
        private val TEMPS = arrayOf(
            floatArrayOf(0.12f, 0f, 0f), floatArrayOf(0.85f, 0f, 0f),
            floatArrayOf(0.9f, 0.7f, 0f), floatArrayOf(1f, 1f, 1f)
        )

        private fun goutDe(genre: String) =
            if (genre.isEmpty()) null else GOUTS.firstOrNull { g -> g.mots.any { it in genre } }

        private fun gout(mots: String, a: FloatArray, b: FloatArray) = Gout(mots.split(' '), a, b)

        /** Lieux dans l'ordre de [Lieu], puis temps. Le premier qui correspond l'emporte. */
        private val GOUTS = listOf(
            gout("metal punk hard goth doom indus grunge core",
                floatArrayOf(0.3f, 0.1f, 0.6f, 2f, 2.2f), floatArrayOf(0.3f, 1f, 1f, 2.2f)),
            gout("rap hip r&b rnb trap drill grime urban",
                floatArrayOf(0.2f, 0.5f, 3f, 0.8f, 0.2f), floatArrayOf(1f, 1.2f, 1.2f, 0.6f)),
            gout("electro techno house trance dubstep bass synth edm dance",
                floatArrayOf(0.3f, 1.2f, 2.4f, 0.8f, 0.6f), floatArrayOf(1.2f, 0.6f, 1f, 0.9f)),
            gout("rock alternativ indie indé",
                floatArrayOf(1.3f, 0.5f, 1.5f, 1.2f, 0.7f), floatArrayOf(1f, 1f, 0.8f, 1.2f)),
            gout("jazz blues soul lounge",
                floatArrayOf(0.6f, 0.7f, 2f, 0.6f, 0.6f), floatArrayOf(0.8f, 1.2f, 1.6f, 0.3f)),
            gout("reggae latin salsa zouk samba bossa disco funk ska pop afro",
                floatArrayOf(1.2f, 3f, 1.2f, 0.2f, 0.2f), floatArrayOf(3f, 0.6f, 0.5f, 0.3f)),
            gout("classi baroque opera opéra soundtrack bande score",
                floatArrayOf(1.6f, 0.9f, 0.4f, 1f, 2.2f), floatArrayOf(1.2f, 1f, 1f, 0.8f)),
            gout("ambient folk country acousti chanson variété",
                floatArrayOf(3f, 1.2f, 0.8f, 0.4f, 0.5f), floatArrayOf(1.8f, 1f, 1f, 0.3f))
        )
    }
}
