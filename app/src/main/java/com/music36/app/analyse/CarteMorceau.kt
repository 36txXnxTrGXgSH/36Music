package com.music36.app.analyse

import java.io.DataInputStream
import java.io.DataOutputStream
import java.io.InputStream
import java.io.OutputStream
import kotlin.math.pow

/** Un son qui apparaît : ce que les jeux donnent à jouer. */
data class Attaque(
    val ms: Int,
    /** 0 : graves, 1 : médiums, 2 : aigus. */
    val bande: Int,
    /** 0 à 255. */
    val force: Int,
    /** Du plus grave (0) au plus aigu (255), dans tout le spectre. */
    val hauteur: Int,
    /** Combien de temps le son reste présent, en millisecondes. */
    val tenue: Int
)

/**
 * Ce que l'application sait d'un morceau une fois qu'elle l'a écouté en entier.
 *
 * Une seule lecture du fichier donne tout : la forme d'onde de la barre, le niveau sonore, et de
 * quoi bâtir un jeu. Le même fichier donne toujours la même carte.
 */
class CarteMorceau(
    val dureeMs: Int,
    /** Niveau perçu, en LUFS (norme BS.1770). `SILENCE` si le morceau est muet. */
    val lufs: Float,
    /** Plus haute valeur atteinte, 1 pour la pleine échelle. */
    val crete: Float,
    val bpm: Float,
    /** Confiance dans les temps, de 0 à 1. */
    val regularite: Float,
    val temps: IntArray,
    /** Rang, de 0 à 3, du premier temps de la mesure. */
    val premierTemps: Int,
    val attaques: List<Attaque>,
    /** Intervalle entre deux points de l'onde, en millisecondes. */
    val pasOnde: Int,
    /** Amplitude des graves, des médiums et des aigus : trois octets par point. */
    val onde: ByteArray,
    val graine: Long,
    /** Instants des frappes, par sorte : [GROSSE_CAISSE], [CAISSE_CLAIRE]… */
    val frappes: Array<IntArray> = Array(SORTES) { IntArray(0) },
    /** Les frappes que suivent les animations, passage par passage. */
    val auto: IntArray = IntArray(0),
    /** Ce que chacune était : un rang de [Suivi]. */
    val sources: ByteArray = ByteArray(0),
    val passages: List<Passage> = emptyList(),
    /** 0 à 11 en majeur à partir de do, 12 à 23 en mineur, −1 si inconnue. */
    val tonalite: Int = -1,
    /** Coups de basse, et la force de chacun, de 0 à 255. */
    val basses: IntArray = IntArray(0),
    val forcesBasses: ByteArray = ByteArray(0),
    /** Montées, drops, pauses et contretemps, dans l'ordre. */
    val evenements: List<Evenement> = emptyList(),
    /** Volume et présence de la voix, [SOUFFLES_PAR_SECONDE] fois par seconde. */
    val souffles: ByteArray = ByteArray(0),
    /** Le style annoncé par l'étiquette, sinon deviné au son. */
    val style: Style = Style.POP
) {
    val points: Int get() = onde.size / 3

    /** Vrai si les temps sont assez réguliers pour s'y fier. */
    val enRythme: Boolean get() = regularite > 0.12f && temps.size > 8

    fun amplitude(point: Int, bande: Int): Float =
        if (point !in 0 until points) 0f else (onde[point * 3 + bande].toInt() and 0xFF) / 255f

    /** Force du passage autour de cet instant, de 0 à 1 : huit secondes, comparées au reste. */
    fun force(ms: Int): Float {
        if (points == 0) return 0f
        val i = (ms / 1_000).coerceIn(0, forces.lastIndex)
        return forces[i]
    }

    private val forces: FloatArray by lazy {
        val parSeconde = maxOf(1, 1_000 / pasOnde)
        val n = maxOf(1, points / parSeconde)
        val brut = FloatArray(n) { s ->
            var somme = 0f
            for (p in s * parSeconde until minOf(points, (s + 1) * parSeconde)) {
                somme += amplitude(p, 0) + amplitude(p, 1) + amplitude(p, 2)
            }
            somme
        }
        val doux = FloatArray(n) { s ->
            val a = maxOf(0, s - 4)
            val b = minOf(n, s + 4)
            var m = 0f
            for (k in a until b) m += brut[k]
            m / (b - a)
        }
        val haut = doux.max().coerceAtLeast(1e-6f)
        FloatArray(n) { (doux[it] / haut).coerceIn(0f, 1f) }
    }

    /**
     * La frappe marquante entre deux instants : le premier drop, sinon la première frappe suivie.
     * −1 s'il n'y en a pas.
     */
    fun accent(de: Int, a: Int): Int {
        fun premier(liste: IntArray): Int {
            val i = liste.binarySearch(de).let { if (it >= 0) it else -it - 1 }
            return if (i < liste.size && liste[i] <= a) liste[i] else -1
        }
        val drop = premier(frappes[DROP])
        return if (drop >= 0) drop else premier(auto)
    }

    /** Rang du dernier temps commencé à cet instant, ou −1. */
    fun rangDuTemps(ms: Int): Int {
        val i = temps.binarySearch(ms)
        return if (i >= 0) i else -i - 2
    }

    /**
     * Hauteurs des bâtons de la barre, pour [n] bâtons, de 0 à 1.
     *
     * ⚠️ Rapportées au plus haut bâton : la barre montre la **forme** du morceau. Un titre
     * enregistré bas y resterait sinon une ligne plate.
     */
    fun batons(n: Int): FloatArray {
        if (n <= 0 || points == 0) return FloatArray(maxOf(n, 0))
        val sortie = FloatArray(n)
        for (i in 0 until n) {
            val a = (i.toLong() * points / n).toInt()
            val b = maxOf(a + 1, ((i + 1).toLong() * points / n).toInt())
            var haut = 0f
            var somme = 0f
            for (p in a until minOf(b, points)) {
                val v = maxOf(amplitude(p, 0), amplitude(p, 1), amplitude(p, 2))
                haut = maxOf(haut, v)
                somme += v
            }
            sortie[i] = 0.4f * haut + 0.6f * somme / (b - a)
        }
        val max = sortie.max().coerceAtLeast(1e-6f)
        for (i in sortie.indices) sortie[i] = (sortie[i] / max).pow(0.8f)
        return sortie
    }

    fun ecrire(flux: OutputStream) = DataOutputStream(flux.buffered()).use { s ->
        s.writeInt(VERSION)
        s.writeInt(dureeMs); s.writeFloat(lufs); s.writeFloat(crete)
        s.writeFloat(bpm); s.writeFloat(regularite); s.writeByte(premierTemps)
        s.writeInt(temps.size); temps.forEach(s::writeInt)
        s.writeInt(attaques.size)
        attaques.forEach {
            s.writeInt(it.ms); s.writeByte(it.bande); s.writeByte(it.force)
            s.writeByte(it.hauteur); s.writeShort(it.tenue)
        }
        s.writeInt(pasOnde); s.writeInt(onde.size); s.write(onde)
        s.writeLong(graine)
        for (liste in frappes) { s.writeInt(liste.size); liste.forEach(s::writeInt) }
        s.writeInt(auto.size); auto.forEach(s::writeInt); s.write(sources)
        s.writeByte(passages.size)
        passages.forEach {
            s.writeInt(it.debutMs); s.writeByte(it.humeur.ordinal)
            s.writeByte(it.groupe); s.writeByte(it.niveau); s.writeByte(it.confiance)
        }
        s.writeByte(tonalite)
        s.writeInt(basses.size); basses.forEach(s::writeInt); s.write(forcesBasses)
        s.writeInt(evenements.size)
        evenements.forEach {
            s.writeInt(it.ms); s.writeInt(it.duree); s.writeByte(it.genre.ordinal); s.writeByte(it.force)
        }
        s.writeInt(souffles.size); s.write(souffles)
        s.writeByte(style.ordinal)
    }

    companion object {
        /** À augmenter dès que l'analyse change : les anciennes cartes sont alors ignorées. */
        const val VERSION = 3
        const val SILENCE = -120f

        /** `null` si le fichier vient d'une autre version ou est abîmé. */
        fun lire(flux: InputStream): CarteMorceau? = runCatching {
            DataInputStream(flux.buffered()).use { s ->
                if (s.readInt() != VERSION) return@use null
                val duree = s.readInt()
                val lufs = s.readFloat()
                val crete = s.readFloat()
                val bpm = s.readFloat()
                val regularite = s.readFloat()
                val premier = s.readUnsignedByte()
                val temps = IntArray(borne(s.readInt())) { s.readInt() }
                val attaques = List(borne(s.readInt())) {
                    Attaque(
                        s.readInt(), s.readUnsignedByte(), s.readUnsignedByte(),
                        s.readUnsignedByte(), s.readUnsignedShort()
                    )
                }
                var suivies = 0
                var graves = 0
                val pas = s.readInt()
                val onde = ByteArray(borne(s.readInt())).also(s::readFully)
                CarteMorceau(
                    duree, lufs, crete, bpm, regularite, temps, premier, attaques, pas, onde,
                    s.readLong(),
                    Array(SORTES) { IntArray(borne(s.readInt())) { s.readInt() } },
                    IntArray(borne(s.readInt())) { s.readInt() }.also { suivies = it.size },
                    ByteArray(suivies).also(s::readFully),
                    List(s.readUnsignedByte()) {
                        Passage(
                            s.readInt(), Humeur.entries[s.readUnsignedByte()],
                            s.readUnsignedByte(), s.readUnsignedByte(), s.readUnsignedByte()
                        )
                    },
                    s.readByte().toInt(),
                    IntArray(borne(s.readInt())) { s.readInt() }.also { graves = it.size },
                    ByteArray(graves).also(s::readFully),
                    List(borne(s.readInt())) {
                        Evenement(
                            s.readInt(), s.readInt(), GenreEvenement.entries[s.readUnsignedByte()],
                            s.readUnsignedByte()
                        )
                    },
                    ByteArray(borne(s.readInt())).also(s::readFully),
                    Style.entries[s.readUnsignedByte()]
                )
            }
        }.getOrNull()

        private fun borne(n: Int): Int = n.also { require(it in 0..1_000_000) }
    }
}

/**
 * Le volume à appliquer pour amener un titre au niveau commun, de 0 à 1.
 *
 * ⚠️ On **baisse** les titres forts, on ne remonte jamais les faibles : au-delà de 1, il faudrait
 * recalculer le son, donc l'altérer, et un pic pourrait saturer.
 */
fun volumeEgalise(lufs: Float): Float =
    if (lufs <= -60f) 1f else 10f.pow((NIVEAU_COMMUN - lufs).coerceIn(-24f, 0f) / 20f)

/** Le niveau commun, en LUFS. Le même que 36MusicPC. */
const val NIVEAU_COMMUN = -18f
