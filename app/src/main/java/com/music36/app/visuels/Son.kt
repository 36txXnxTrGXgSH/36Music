package com.music36.app.visuels

import com.music36.app.analyse.ACCENT
import com.music36.app.analyse.CarteMorceau
import com.music36.app.analyse.Fft
import com.music36.app.analyse.Suivi
import com.music36.app.analyse.BASSE
import com.music36.app.analyse.CAISSE_CLAIRE
import com.music36.app.analyse.CHARLESTON
import com.music36.app.analyse.DROP
import com.music36.app.analyse.GROSSE_CAISSE
import com.music36.app.analyse.SORTES
import com.music36.app.analyse.MELODIE
import com.music36.app.analyse.NotesDuSpectre
import com.music36.app.analyse.REPOS
import com.music36.app.analyse.Ressenti
import com.music36.app.analyse.Style
import com.music36.app.analyse.tempo
import com.music36.app.analyse.tonaliteDe
import kotlin.math.abs
import kotlin.math.exp
import kotlin.math.ln
import kotlin.math.log10
import kotlin.math.pow
import kotlin.math.sqrt

/**
 * Le son à cet instant, tel que le reçoivent les animations de 36MusicPC.
 *
 * ⚠️ Mêmes champs, mêmes échelles que `SoundFrame` : les shaders viennent de là, et la moindre
 * différence de réglage se verrait à l'écran.
 */
class Son {
    /** Spectre lissé, de 0 à 1, bandes logarithmiques de 35 Hz à 16 kHz. */
    val bandes = FloatArray(BANDES)
    val cretes = FloatArray(BANDES)
    /** 256 points de la vibration elle-même. */
    val onde = FloatArray(256)
    var volume = 0f
    var grave = 0f
    var energie = 0f
    /** 1 au moment d'une frappe suivie, puis décroît vers 0. */
    var temps = 0f
    var nombreTemps = 0
    var depuis = 1f
    /** Ce que l'on suit : un rang de [Suivi]. */
    var source = Suivi.TEMPO.ordinal
    /** Élan donné par un drop. */
    var elan = 0f
    /** Dernier coup de basse : 1, puis décroît ; son rang, les secondes depuis lui, sa force de 0 à 1. */
    var basse = 0f
    var nombreBasses = 0
    var depuisBasse = 1f
    var forceBasse = 0f
    /** Montée, drop, pause, contretemps, souffle du morceau et voix. */
    val ressenti = Ressenti()
    var style = Style.POP
    val frappes = FloatArray(SORTES)
    val nombreFrappes = IntArray(SORTES)
    val niveau1 = FloatArray(3)
    val niveau2 = FloatArray(7)
    val attaques = FloatArray(3)
    val notes = FloatArray(12)
    /** 0 à 11 en majeur, 12 à 23 en mineur, −1 si inconnue. */
    var tonalite = -1
    var couleur = 0f
    var nouveaute = 0f
    var bruit = 0f
    var bpm = 0f
    var regularite = 0f

    val dominante: Int
        get() = if (niveau1[2] >= niveau1[1] && niveau1[2] >= niveau1[0]) 2
        else if (niveau1[1] >= niveau1[0]) 1 else 0

    fun copier(s: Son) {
        s.bandes.copyInto(bandes); s.cretes.copyInto(cretes); s.onde.copyInto(onde)
        volume = s.volume; grave = s.grave; energie = s.energie
        temps = s.temps; nombreTemps = s.nombreTemps; depuis = s.depuis; source = s.source
        elan = s.elan
        basse = s.basse; nombreBasses = s.nombreBasses; depuisBasse = s.depuisBasse; forceBasse = s.forceBasse
        ressenti.copier(s.ressenti); style = s.style
        s.frappes.copyInto(frappes); s.nombreFrappes.copyInto(nombreFrappes)
        s.niveau1.copyInto(niveau1); s.niveau2.copyInto(niveau2); s.attaques.copyInto(attaques)
        s.notes.copyInto(notes)
        tonalite = s.tonalite; couleur = s.couleur; nouveaute = s.nouveaute; bruit = s.bruit
        bpm = s.bpm; regularite = s.regularite
    }

    /**
     * Choisit la frappe que suivent les animations. Avec la carte du morceau elle est connue, non
     * devinée ; sans elle, l'écoute en direct suffit.
     */
    fun suivre(carte: CarteMorceau?, secondes: Double) {
        var drop = depuisForce(frappes[DROP])
        depuis = depuisForce(temps)
        source = Suivi.TEMPO.ordinal
        style = carte?.style ?: Style.POP
        if (carte == null) ressenti.impact = exp(-drop * 1.1f)
        else {
            ressenti.lire(carte.evenements, carte.souffles, secondes)
            val ms = (secondes.coerceAtLeast(0.0) * 1000).toInt()
            val n = rangApres(carte.basses, ms)
            depuisBasse = ecart(carte.basses, n, ms)
            basse = exp(-depuisBasse * 5f)
            nombreBasses = n
            forceBasse = if (n == 0) 0f else (carte.forcesBasses[n - 1].toInt() and 0xFF) / 255f
        }
        if (carte != null && carte.auto.isNotEmpty()) {
            val ms = (secondes.coerceAtLeast(0.0) * 1000).toInt()
            for (k in 0 until SORTES) {
                val liste = carte.frappes[k]
                val n = rangApres(liste, ms)
                frappes[k] = exp(-ecart(liste, n, ms) * 5f)
                nombreFrappes[k] = n
                if (k == DROP) drop = ecart(liste, n, ms)
            }
            val n = rangApres(carte.auto, ms)
            val s = ecart(carte.auto, n, ms)
            temps = if (n == 0) 0f else style.enveloppe(s)
            nombreTemps = n
            depuis = s.coerceAtMost(60f)
            source = carte.sources.getOrElse(n - 1) { 0 }.toInt()
        }
        elan = exp(-drop * 1.7f)
    }

    private fun depuisForce(v: Float) = -ln(v.coerceAtLeast(0.006f)) / 5f

    private fun ecart(liste: IntArray, n: Int, ms: Int): Float =
        if (n == 0) 1000f else (ms - liste[n - 1]) / 1000f

    companion object {
        const val BANDES = 64

        /** Combien d'instants de cette liste sont passés à [ms]. */
        internal fun rangApres(liste: IntArray, ms: Int): Int {
            val i = liste.binarySearch(ms)
            if (i < 0) return -i - 1
            var k = i + 1
            while (k < liste.size && liste[k] == ms) k++
            return k
        }
    }
}

/**
 * Tire un [Son] des derniers échantillons entendus, comme `Extractor` dans 36MusicPC.
 *
 * Tout est alloué à la construction. Il avance par pas de dix millisecondes, quelle que soit la
 * cadence de l'écran : une frappe se reconnaît à ce qui monte en vingt millisecondes.
 */
class AnalyseVisuelle(private val lire: (FloatArray) -> Boolean, private val frequence: () -> Int) {
    val son = Son()
    private val recu = FloatArray(PASSE + RAB)
    private val ffts = arrayOf(Fft(8192), Fft(4096), Fft(2048), Fft(1024))
    private val brut = FloatArray(Son.BANDES)
    private val anciens = Array(2) { FloatArray(Son.BANDES) }
    private var tour = 0
    private var reste = 0f
    private var notes: NotesDuSpectre? = null
    private var cadenceNotes = 0f
    private val ici = FloatArray(12)
    private val longues = FloatArray(12)
    private val moyenne = FloatArray(3) { 0.02f }
    private val ecart = FloatArray(3) { 0.02f }
    private val depuis = FloatArray(3) { 1f }
    private val frappeMoyenne = FloatArray(SORTES) { 0.02f }
    private val frappeEcart = FloatArray(SORTES) { 0.02f }
    private val frappeDepuis = FloatArray(SORTES) { 1f }
    private val montees = FloatArray(SORTES)
    private var basMoyen = 0f
    private var graveMoyen = 0f
    private var dernierTemps = 1f
    private val pouls = FloatArray(POULS)
    private val ligne = FloatArray(POULS)
    private var ouPouls = 0
    private var tempsPouls = 0f
    private var hautPouls = 0f
    private var avantTempo = 0f
    private var bandeDebut = IntArray(Son.BANDES)
    private var bandeFin = IntArray(Son.BANDES)
    private var pour = 0f

    /** Vrai quand plus rien ne bouge : l'horloge peut s'arrêter. */
    val calme: Boolean get() = son.energie < 0.004f && son.temps < 0.01f

    fun avancer(dt: Float, enLecture: Boolean) {
        val present = lire(recu) && enLecture
        if (!present) recu.fill(0f)
        val f = frequence().toFloat().let { if (it < 4_000f) 44_100f else it }
        // Un fichier à 96 ou 192 kHz : on ne garde qu'un échantillon sur deux ou quatre, moyennés.
        val facteur = (f / 48_000f).let { if (it < 1.5f) 1 else if (it < 3f) 2 else 4 }
        val rab = if (facteur == 1) recu.size - PASSE else {
            val n = recu.size / facteur
            for (i in 0 until n) {
                var s = 0f
                for (k in 0 until facteur) s += recu[i * facteur + k]
                recu[i] = s / facteur
            }
            (n - PASSE).coerceAtLeast(0)
        }
        val cadence = f / facteur
        if (pour != cadence) ranger(cadence)
        val utile = if (facteur == 1) recu.size else recu.size / facteur
        reste += dt.coerceAtMost(0.1f)
        val pas = (reste / TROU).toInt().coerceAtMost(8)
        reste -= pas * TROU
        for (i in pas - 1 downTo 0) {
            // Les pas en retard regardent un peu plus tôt dans le son déjà reçu.
            val recul = (i * TROU * cadence).toInt().coerceAtMost(rab)
            passe(utile - recul, cadence)
        }
        if (pas > 0) {
            volumeEtForme(utile)
            suivreLesNotes(utile, cadence, pas * TROU)
        }
    }

    private fun ranger(cadence: Float) {
        pour = cadence
        for (i in 0 until Son.BANDES) {
            val fft = fftDe(i)
            val dernier = fft.puissance.size - 2f
            fun case(hz: Float) = (hz / cadence * fft.taille).coerceIn(1f, dernier).toInt()
            bandeDebut[i] = case(bord(i))
            bandeFin[i] = maxOf(bandeDebut[i], case(bord(i + 1)))
        }
    }

    private fun fftDe(bande: Int): Fft {
        val hz = bord(bande)
        return if (hz < 400f) ffts[1] else if (hz < 2_500f) ffts[2] else ffts[3]
    }

    private fun calculer(fft: Fft, fin: Int) {
        val debut = fin - fft.taille
        if (debut >= 0) fft.calculer(recu, debut) else fft.puissance.fill(0f)
    }

    private fun passe(fin: Int, cadence: Float) {
        for (k in 1..3) calculer(ffts[k], fin)
        spectre()
        niveaux(cadence)
        if (fin == recu.size || tour and 1 == 0) teinte(cadence)
        frapper()
        battre()
    }

    /** Fenêtre longue dans les graves, courte dans les aigus : finesse ou rapidité, selon la zone. */
    private fun spectre() {
        val s = son
        val chute = exp(-TROU * 7f)
        var somme = 0f
        for (i in 0 until Son.BANDES) {
            val p = fftDe(i).puissance
            var haut = 0f
            for (k in bandeDebut[i]..bandeFin[i]) if (p[k] > haut) haut = p[k]
            val bruit = if (fftDe(i) === ffts[1]) 0f else if (fftDe(i) === ffts[2]) -1.5f else -3f
            // −70 à −5 dB ramenés sur 0 à 1 ; la pente compense la chute des aigus.
            val db = 20f * log10(sqrt(haut * 1.5f).coerceAtLeast(1e-7f)) + bruit + i * 0.25f
            brut[i] = ((db + 70f) / 65f).coerceIn(0f, 1f)
            s.bandes[i] = maxOf(brut[i], s.bandes[i] * chute)
            s.cretes[i] = maxOf(s.bandes[i], s.cretes[i] - TROU * 0.35f)
            somme += s.bandes[i]
        }
        var g = 0f
        for (i in 0 until 12) g += s.bandes[i]
        s.grave = g / 12f
        s.energie = somme / Son.BANDES
    }

    private fun niveaux(cadence: Float) {
        val s = son
        val chute = exp(-TROU * 6f)
        fun energie(fft: Fft, a: Float, b: Float) = fft.energie(cadence, a, b) * 0.5f
        fun niveau(e: Float, plus: Float) =
            ((10f * log10(e.coerceAtLeast(1e-9f)) + 52f + plus) / 46f).coerceIn(0f, 1f)
        val e0 = energie(ffts[1], 20f, 60f)
        val e1 = energie(ffts[1], 60f, 250f)
        val e2 = energie(ffts[1], 250f, 500f)
        val e3 = energie(ffts[2], 500f, 2_000f)
        val e4 = energie(ffts[2], 2_000f, 4_000f)
        val e5 = energie(ffts[3], 4_000f, 6_000f)
        val e6 = energie(ffts[3], 6_000f, 20_000f)
        fun poser(t: FloatArray, i: Int, v: Float) { t[i] = maxOf(v, t[i] * chute) }
        poser(s.niveau1, 0, niveau(e0 + e1 + e2, 0f))
        poser(s.niveau1, 1, niveau(e3 + e4, 6f))
        poser(s.niveau1, 2, niveau(e5 + e6, 14f))
        poser(s.niveau2, 0, niveau(e0, 2f)); poser(s.niveau2, 1, niveau(e1, 0f))
        poser(s.niveau2, 2, niveau(e2, 5f)); poser(s.niveau2, 3, niveau(e3, 6f))
        poser(s.niveau2, 4, niveau(e4, 11f)); poser(s.niveau2, 5, niveau(e5, 16f))
        poser(s.niveau2, 6, niveau(e6, 15f))
    }

    /** Sombre ou brillant, note pure ou bruit. */
    private fun teinte(cadence: Float) {
        val p = ffts[2].puissance
        val pas = cadence / ffts[2].taille
        val fin = minOf((16_000f / pas).toInt(), p.size - 1)
        val debut = maxOf(1, (35f / pas).toInt())
        var somme = 0f
        var place = 0f
        var logs = 0f
        for (k in debut..fin) {
            val a = sqrt(p[k] * 0.5f)
            somme += a
            place += a * (ln(k * pas / 35f) / ETENDUE).coerceIn(0f, 1f)
            logs += ln(a + 1e-9f)
        }
        if (somme < 1e-4f) {
            son.couleur = 0f
            son.bruit = 0f
        } else {
            val n = fin - debut + 1
            son.couleur = place / somme
            son.bruit = (exp(logs / n) / (somme / n)).coerceIn(0f, 1f)
        }
    }

    private fun montee(vieux: FloatArray, a: Int, b: Int): Float {
        var s = 0f
        for (i in a until b) s += maxOf(0f, brut[i] - vieux[i])
        return s / (b - a)
    }

    private fun frapper() {
        val dt = TROU
        val s = son
        val vieux = anciens[tour]
        val f0 = montee(vieux, 0, MEDIUMS)
        val f1 = montee(vieux, MEDIUMS, AIGUS)
        val f2 = montee(vieux, AIGUS, Son.BANDES)
        s.nouveaute = ((f0 + f1 + f2) * 2f).coerceAtMost(1f)
        val k = (dt * 1.5f).coerceAtMost(1f)
        for (i in 0 until 3) {
            val v = if (i == 0) f0 else if (i == 1) f1 else f2
            depuis[i] += dt
            s.attaques[i] *= exp(-dt * 8f)
            if (v > moyenne[i] + ecart[i] * 1.8f + 0.035f && depuis[i] > 0.09f) {
                s.attaques[i] = 1f
                depuis[i] = 0f
            }
            ecart[i] += (abs(v - moyenne[i]) - ecart[i]) * k
            moyenne[i] += (v - moyenne[i]) * k
        }
        val bas = montee(vieux, 0, 14)
        val corps = montee(vieux, 20, 28)
        val milieu = montee(vieux, 36, 50)
        val air = montee(vieux, 55, Son.BANDES)
        montees[GROSSE_CAISSE] = bas
        montees[CAISSE_CLAIRE] = if (corps > milieu * 0.25f) milieu else 0f
        montees[CHARLESTON] = if (corps < air * 0.5f) air else 0f
        montees[BASSE] = if (milieu < bas * 0.4f) montee(vieux, 0, 18) else 0f
        montees[MELODIE] = montee(vieux, 26, 44)
        montees[ACCENT] = f0 * 0.5f + f1 * 0.35f + f2 * 0.15f
        montees[DROP] = if (s.grave > 0.7f) maxOf(0f, s.grave - basMoyen - 0.14f) else 0f
        basMoyen += (s.grave - basMoyen) * (dt * 3.5f).coerceAtMost(1f)
        for (i in 0 until SORTES) {
            val v = montees[i]
            frappeDepuis[i] += dt
            s.frappes[i] *= exp(-dt * 5f)
            if (v > frappeMoyenne[i] + frappeEcart[i] * 2f + 0.04f && frappeDepuis[i] > REPOS[i]) {
                s.frappes[i] = 1f
                s.nombreFrappes[i]++
                frappeDepuis[i] = 0f
            }
            frappeEcart[i] += (abs(v - frappeMoyenne[i]) - frappeEcart[i]) * k
            frappeMoyenne[i] += (v - frappeMoyenne[i]) * k
        }
        // Coups de basse et souffle en direct ; la carte du morceau les remplace dès qu'elle est prête.
        s.depuisBasse += dt
        s.basse = exp(-s.depuisBasse * 5f)
        if (s.depuisBasse > REPOS[GROSSE_CAISSE] &&
            (s.frappes[GROSSE_CAISSE] == 1f || s.frappes[BASSE] == 1f || s.frappes[DROP] == 1f)
        ) {
            s.basse = 1f
            s.depuisBasse = 0f
            s.forceBasse = (0.35f + bas * 3f).coerceAtMost(1f)
            s.nombreBasses++
        }
        val r = s.ressenti
        val neuf = r.souffle + (s.energie * 1.6f - r.souffle) * (dt * 0.8f)
        r.pente = ((s.energie * 1.6f - neuf) * 2f).coerceIn(-1f, 1f)
        r.souffle = neuf.coerceIn(0f, 1f)
        hautPouls = maxOf(hautPouls, f0 * 1.5f + f1 + f2 * 0.7f)
        dernierTemps += dt
        s.temps *= exp(-dt * 5f)
        val force = s.grave * s.grave
        if (force > graveMoyen * 1.18f + 0.01f && dernierTemps > 0.24f) {
            s.temps = 1f
            s.nombreTemps++
            dernierTemps = 0f
        }
        graveMoyen += (force - graveMoyen) * (dt * 2.5f).coerceAtMost(1f)
        brut.copyInto(anciens[tour])
        tour = (tour + 1) % anciens.size
    }

    /** Le tempo se juge sur huit secondes, une fois par seconde. */
    private fun battre() {
        tempsPouls += TROU
        while (tempsPouls >= 1f / CADENCE_POULS) {
            tempsPouls -= 1f / CADENCE_POULS
            pouls[ouPouls] = hautPouls
            hautPouls = 0f
            ouPouls = (ouPouls + 1) % POULS
        }
        avantTempo -= TROU
        if (avantTempo <= 0f) {
            avantTempo = 1f
            pouls.copyInto(ligne, 0, ouPouls, POULS)
            pouls.copyInto(ligne, POULS - ouPouls, 0, ouPouls)
            val (bpm, sur) = tempo(ligne, CADENCE_POULS)
            son.bpm = bpm
            son.regularite = sur
        }
    }

    private fun volumeEtForme(fin: Int) {
        var somme = 0f
        for (i in fin - 2048 until fin) somme += recu[i] * recu[i]
        son.volume = sqrt(somme / 2048f)
        val gain = 0.35f / maxOf(son.volume, 0.12f)
        for (i in 0 until 256) son.onde[i] = (recu[fin - 1024 + i * 4] * gain).coerceIn(-1f, 1f)
    }

    private fun suivreLesNotes(fin: Int, cadence: Float, dt: Float) {
        if (notes == null || cadenceNotes != cadence) {
            notes = NotesDuSpectre(8192, cadence)
            cadenceNotes = cadence
        }
        calculer(ffts[0], fin)
        notes!!.repartir(ffts[0].puissance, ici)
        var haut = 0f
        for (v in ici) if (v > haut) haut = v
        val k = (dt * 12f).coerceAtMost(1f)
        val lent = (dt * 0.12f).coerceAtMost(1f)
        for (i in 0 until 12) {
            val n = if (haut > 1e-4f) ici[i] / haut else 0f
            son.notes[i] += (n - son.notes[i]) * k
            longues[i] += (n - longues[i]) * lent
        }
        val t = tonaliteDe(longues)
        son.tonalite = if (t != null && t.second > 0.55f) t.first else -1
    }

    private companion object {
        const val PASSE = 8192
        /** De quoi réduire un fichier à 192 kHz, ou rattraper quelques pas de retard. */
        const val RAB = 8192 * 3
        const val TROU = 0.01f
        const val MEDIUMS = 28
        const val AIGUS = 50
        const val POULS = 720
        const val CADENCE_POULS = 90f
        val ETENDUE = ln(16_000f / 35f)
        private val BORDS = FloatArray(Son.BANDES + 1) { 35f * (16_000f / 35f).pow(it / Son.BANDES.toFloat()) }
        fun bord(i: Int) = BORDS[i]
    }
}
