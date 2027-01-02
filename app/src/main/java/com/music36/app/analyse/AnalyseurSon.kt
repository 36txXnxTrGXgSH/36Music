package com.music36.app.analyse

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.exp
import kotlin.math.ln
import kotlin.math.log10
import kotlin.math.log2
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sqrt
import kotlin.math.tan

/**
 * Écoute un morceau morceau par morceau et en tire une [CarteMorceau].
 *
 * Le son arrive tel que le décodeur le rend, canaux entrelacés. Le niveau se mesure à la fréquence
 * d'origine ; le reste travaille autour de 22 kHz, qui suffit pour trouver les attaques.
 */
class AnalyseurSon(private val echantillonnage: Int, private val canaux: Int) {
    init { require(echantillonnage in 4_000..768_000 && canaux in 1..8) }

    private val facteur = (echantillonnage / 22_050f).roundToInt().coerceAtLeast(1)
    private val cadence = echantillonnage / facteur.toFloat()

    // --- Niveau, norme BS.1770 ---
    private val filtres = Array(canaux) { FiltreK(echantillonnage) }
    private val tranche = echantillonnage / 10
    private var dansTranche = 0
    private var energieTranche = 0.0
    private val tranches = ListeFlottants()
    private var crete = 0f

    // --- Attaques et onde ---
    private val fft = Fft(FENETRE)
    private val tampon = FloatArray(1 shl 15)
    /** Demi-différence des deux voies : ce qui n'est pas au centre, donc pas la voix. */
    private val cotes = FloatArray(1 shl 15)
    private var remplis = 0
    private var cumul = 0f
    private var cumulCote = 0f
    private var dansCumul = 0
    private var recus = 0L
    private val trames = ArrayList<FloatArray>()
    private val amplitudes = ListeFlottants()

    // --- Notes : une fenêtre quatre fois plus longue, pour les séparer dans les graves ---
    private val longue = Fft(LONGUE)
    private val repartition = NotesDuSpectre(LONGUE, cadence)
    private val notes = ArrayList<FloatArray>()
    private var pousses = 0L

    // --- Voix : toutes les deux trames, sa présence et la part centrée de chaque bande ---
    private val large = Fft(LONGUE)
    private val voix = Voix(LONGUE, cadence)
    private val chantee = ListeFlottants()
    private val centre = ArrayList<FloatArray>()

    /** [valeurs] : [trames] × canaux échantillons, entre −1 et 1. */
    fun ajouter(valeurs: FloatArray, trames: Int) {
        // Par tranches de 100 ms au plus : la mesure du niveau tombe toujours sur une fin de bloc.
        var fait = 0
        while (fait < trames) {
            val n = minOf(trames - fait, tranche - dansTranche)
            for (c in 0 until canaux) {
                val f = filtres[c]
                energieTranche += f.passer(valeurs, fait * canaux + c, canaux, n)
                if (f.crete > crete) crete = f.crete
            }
            dansTranche += n
            if (dansTranche == tranche) {
                tranches.ajouter((energieTranche / tranche).toFloat())
                dansTranche = 0
                energieTranche = 0.0
            }
            fait += n
        }
        val echelle = 1f / (canaux * facteur)
        val moitie = 0.5f / facteur
        val total = trames * canaux
        var i = 0
        var somme = cumul
        var cote = cumulCote
        var compte = dansCumul
        while (i < total) {
            if (canaux >= 2) {
                val d = valeurs[i] - valeurs[i + 1]
                if (d.isFinite()) cote += d
            }
            var c = 0
            while (c < canaux) {
                val v = valeurs[i++]
                if (v.isFinite()) somme += v
                c++
            }
            if (++compte == facteur) {
                pousser(somme * echelle, cote * moitie)
                somme = 0f
                cote = 0f
                compte = 0
            }
        }
        cumul = somme
        cumulCote = cote
        dansCumul = compte
        recus += trames
    }

    private fun pousser(v: Float, cote: Float) {
        pousses++
        cotes[remplis] = cote
        tampon[remplis++] = v
        if (remplis == tampon.size) vider()
    }

    private fun vider() {
        var debut = 0
        while (remplis - debut >= LONGUE && trames.size < assez) {
            mesurer(debut)
            debut += PAS
        }
        tampon.copyInto(tampon, 0, debut, remplis)
        cotes.copyInto(cotes, 0, debut, remplis)
        remplis -= debut
    }

    /** Nombre de trames à ne pas dépasser : connu seulement à la fin. */
    private var assez = Int.MAX_VALUE

    private fun mesurer(debut: Int) {
        if (trames.size % ECOUTE == 0) {
            longue.calculer(tampon, debut)
            if (trames.size % 8 == 0) {
                notes.add(FloatArray(12).also { repartition.repartir(longue.puissance, it) })
            }
            if (canaux >= 2) large.calculer(cotes, debut)
            chantee.ajouter(voix.ecouter(longue.puissance, large.puissance, ECOUTE * PAS / cadence))
            centre.add(FloatArray(BANDES) { b ->
                val m = longue.energie(cadence, LIMITES[b], LIMITES[b + 1])
                val s = large.energie(cadence, LIMITES[b], LIMITES[b + 1])
                (1f - s / m.coerceAtLeast(1e-12f)).coerceIn(0f, 1f)
            })
        }
        fft.calculer(tampon, debut)
        trames.add(FloatArray(BANDES) { b ->
            val e = fft.energie(cadence, LIMITES[b], LIMITES[b + 1]).coerceAtLeast(1e-10f)
            ((10f * log10(e) + 85f) / 80f).coerceIn(0f, 1f)
        })
        amplitudes.ajouter(sqrt(fft.energie(cadence, 20f, 500f)))
        amplitudes.ajouter(sqrt(fft.energie(cadence, 500f, 4_000f)))
        amplitudes.ajouter(sqrt(fft.energie(cadence, 4_000f, 10_000f)))
    }

    /** `null` si le morceau est trop court ou muet. [connu] : le style donné par l'étiquette du fichier. */
    fun terminer(connu: Style? = null): CarteMorceau? {
        assez = (pousses / PAS).toInt() + 1
        repeat(LONGUE) { pousser(0f, 0f) }
        vider()
        val fps = cadence / PAS
        val fort = (0 until amplitudes.taille).maxOfOrNull { amplitudes[it] } ?: 0f
        if (trames.size < fps * 2 || fort < 1e-4f) return null

        val flux = flux()
        val total = FloatArray(flux.size) { flux[it][0] * 1.5f + flux[it][1] + flux[it][2] * 0.7f }
        val (devine, regularite) = tempo(total, fps)
        val battements = if (devine > 0f) suivreLesTemps(total, fps * 60f / devine) else IntArray(0)
        val bpm = if (battements.size > 1) {
            60f * fps * (battements.size - 1) / (battements.last() - battements.first())
        } else devine
        val premier = (0 until 4).maxBy { r ->
            var s = 0f
            for (i in r until battements.size step 4) s += flux[battements[i]][0]
            s
        }
        val pas = maxOf(50, ((recus * 1_000 / echantillonnage) / POINTS_MAX).toInt() + 1)
        val duree = (recus * 1_000 / echantillonnage).toInt()
        val temps = IntArray(battements.size) { instant(battements[it]) }
        // Les frappes que suivent les animations se mesurent sur les instruments, voix écartée. Le tempo et
        // les attaques des jeux, non : au centre avec la batterie, elle emporterait la preuve du rythme.
        val garde = instruments()
        val frappes = chercherLesFrappes(trames, garde, fps)
        for (k in frappes.indices) frappes[k] = IntArray(frappes[k].size) { instant(frappes[k][it]) }
        val forces = FloatArray(trames.size) { t ->
            var e = 0f
            for (g in 0 until 3) e += amplitudes[t * 3 + g] * amplitudes[t * 3 + g]
            e
        }
        val batterie = reunies(frappes, sortesDe(Suivi.BATTERIE), 0, Int.MAX_VALUE)
        val courbes = arrayOf(
            total, FloatArray(flux.size) { flux[it][0] }, FloatArray(flux.size) { flux[it][1] },
            FloatArray(flux.size) { flux[it][2] }
        )
        val surs = confiances(courbes, battements, fps) { a, b ->
            val de = instant(a)
            val vers = instant(b)
            accordAvecLaBatterie(temps.filter { it in de until vers }, batterie.filter { it in de until vers })
        }
        val connues = surs.filter { it >= 0f }
        val confiance = if (connues.isEmpty()) 0f else connues.average().toFloat()
        val passages = juger(decouper(trames, forces, notes, fps, temps, premier), surs, duree)

        val style = connu ?: Style.deviner(traits(confiance, batterie.size * 60_000f / duree.coerceAtLeast(1)))
        val accents = accents(if (garde == null) flux else flux(garde), fps, style)
        frappes[ACCENT] = IntArray(accents.size) { accents[it].ou }
        val basses = enInstants(marquantes(forceDesBasses(), fps, 0.22f, 0.42f))
        val volume = volumes(fps)
        val evenements = (grandsMouvements(volume, graves(fps), SOUFFLES_PAR_SECONDE.toFloat(), basses) +
            contretemps(accents, temps) { ms -> passages[passageA(passages, ms)].confiance > TEMPO_SUR * 255f })
            .sortedBy { it.ms }
        val (auto, sources) = choisirLeSuivi(frappes, temps, passages, duree)
        val somme = FloatArray(12)
        for (n in notes) for (i in 0 until 12) somme[i] += n[i]
        return CarteMorceau(
            dureeMs = duree,
            lufs = lufs(),
            crete = crete,
            bpm = bpm,
            regularite = regularite,
            temps = temps,
            premierTemps = premier,
            attaques = attaques(flux),
            pasOnde = pas,
            onde = onde(pas, fort),
            graine = graine(),
            frappes = frappes,
            auto = auto,
            sources = sources,
            passages = passages,
            tonalite = tonaliteDe(somme)?.first ?: -1,
            basses = IntArray(basses.size) { basses[it].ou },
            forcesBasses = ByteArray(basses.size) { basses[it].force.toByte() },
            evenements = evenements,
            souffles = souffles(volume, fps),
            style = style
        )
    }

    private fun passageA(passages: List<Passage>, ms: Int): Int =
        (premierApres(passages.size) { passages[it].debutMs > ms } - 1).coerceAtLeast(0)

    /** Donne à chaque passage la confiance des tranches dont le milieu tombe dedans, sinon de la plus proche. */
    private fun juger(passages: List<Passage>, surs: FloatArray, duree: Int): List<Passage> =
        passages.mapIndexed { i, p ->
            val fin = passages.getOrNull(i + 1)?.debutMs ?: duree
            val dedans = surs.indices.filter {
                surs[it] >= 0f && ((it * PAS_JUGE + DUREE_JUGEE * 0.5f) * 1000f).toInt() in p.debutMs until fin
            }
            val t = if (dedans.isNotEmpty()) dedans.map { surs[it] }.average().toFloat()
            else surs[(p.debutMs / 1000f / PAS_JUGE).toInt().coerceAtMost(surs.lastIndex)].coerceAtLeast(0f)
            p.copy(confiance = (t * 255f).toInt())
        }

    /** Une attaque marque par sa montée et par la force où elle arrive. */
    private fun accents(flux: Array<FloatArray>, fps: Float, style: Style): List<Marque> {
        val g = gout(style)
        val force = FloatArray(trames.size) { t ->
            var s = 0f
            for (k in 0 until 3) {
                val apres = niveau(minOf(t + 1, trames.lastIndex), COUPES[k], COUPES[k + 1])
                s += g[k + 1] * flux[t][k] * apres * apres
            }
            s
        }
        return enInstants(marquantes(force, fps, g[0], 0.5f))
    }

    private fun forceDesBasses() = FloatArray(trames.size) { t ->
        val avant = trames.getOrNull(t - RETARD)
        var montee = 0f
        for (b in 0 until PROFONDES) montee += maxOf(0f, trames[t][b] - (avant?.get(b) ?: 0f))
        val apres = niveau(minOf(t + 1, trames.lastIndex), 0, PROFONDES)
        montee / PROFONDES * apres * apres
    }

    private fun enInstants(marques: List<Marque>): List<Marque> =
        marques.map { Marque(instant(it.ou), it.force) }.distinctBy { it.ou }

    private fun niveau(t: Int, a: Int, b: Int): Float {
        var s = 0f
        for (i in a until b) s += trames[t][i]
        return s / (b - a)
    }

    private fun parSouffle(fps: Float, valeur: (Int, Int) -> Float): FloatArray {
        val pas = fps / SOUFFLES_PAR_SECONDE
        return FloatArray((trames.size / pas).toInt()) { valeur((it * pas).toInt(), ((it + 1) * pas).toInt()) }
    }

    /** Volume, en décibels, [SOUFFLES_PAR_SECONDE] fois par seconde. */
    private fun volumes(fps: Float) = parSouffle(fps) { a, b ->
        var s = 0f
        for (i in a * 3 until b * 3) s += amplitudes[i] * amplitudes[i]
        10f * log10((s / (b - a).coerceAtLeast(1)).coerceAtLeast(1e-9f))
    }

    private fun graves(fps: Float) = parSouffle(fps) { a, b ->
        var s = 0f
        for (t in a until b) s += niveau(t, 0, PROFONDES)
        s / (b - a).coerceAtLeast(1) * 80f
    }

    /** Souffle du morceau : volume sur deux secondes, entre son plus bas et son plus haut ; puis la voix. */
    private fun souffles(volume: FloatArray, fps: Float): ByteArray {
        if (volume.isEmpty()) return ByteArray(0)
        val autour = SOUFFLES_PAR_SECONDE
        val lent = FloatArray(volume.size) { i ->
            val a = maxOf(0, i - autour)
            val b = minOf(volume.size, i + autour + 1)
            var s = 0f
            for (k in a until b) s += volume[k]
            s / (b - a)
        }
        val haut = lent.max()
        // Un morceau égal ne doit pas paraître respirer : douze décibels d'écart au moins.
        val bas = lent.min().coerceIn(haut - 34f, haut - 12f)
        val pas = fps / ECOUTE / SOUFFLES_PAR_SECONDE
        return ByteArray(volume.size * 2) { i ->
            val v = if (i % 2 == 0) (lent[i / 2] - bas) / (haut - bas)
            else chantee[((i / 2 * pas).toInt() + avance()).coerceAtMost(chantee.taille - 1)]
            (v.coerceIn(0f, 1f) * 255f).toInt().toByte()
        }
    }

    /** Retard de la mesure de voix, en écoutes : elle se souvient des derniers instants. */
    private fun avance() = (0.40f * cadence / (PAS * ECOUTE)).toInt()

    /**
     * Part de chaque bande laissée aux instruments, trame par trame : une voix présente retire ce qui se
     * trouve au centre, sauf dans les graves et l'extrême aigu. `null` si le morceau n'est pas chanté.
     */
    private fun instruments(): Array<FloatArray>? {
        if ((0 until chantee.taille).all { chantee[it] < 0.05f }) return null
        val zone = FloatArray(BANDES) { Voix.emprise(sqrt(LIMITES[it] * LIMITES[it + 1])) }
        val avance = avance()
        val parts = Array(centre.size) { i ->
            val voix = chantee[(i + avance).coerceAtMost(chantee.taille - 1)]
            FloatArray(BANDES) { b -> 1f - zone[b] * voix * centre[i][b] }
        }
        return Array(trames.size) { parts[(it / ECOUTE).coerceAtMost(parts.lastIndex)] }
    }

    /** Ce qui trahit le style d'un morceau, mesuré sur ses passages audibles. */
    private fun traits(confiance: Float, batterie: Float): Traits {
        val entendues = (trames.indices step 4).sortedBy { niveau(it, 0, BANDES) }
        val fortes = entendues.drop(entendues.size / 4)
        fun moyenne(f: (Int) -> Float): Float {
            var s = 0f
            for (t in fortes) s += f(t)
            return s / fortes.size.coerceAtLeast(1)
        }
        fun bandes(a: Int, b: Int) = moyenne { niveau(it, a, b) }
        fun a(part: Float) = niveau(entendues[(entendues.lastIndex * part).toInt()], 0, BANDES)
        val corps = bandes(8, 14)
        val milieu = bandes(16, 23)
        var voix = 0f
        for (i in 0 until chantee.taille) voix += chantee[i]
        return Traits(
            confiance = confiance, batterie = batterie, basse = bandes(0, 5) - corps, ecart = a(0.9f) - a(0.1f),
            grain = milieu - corps, air = bandes(27, BANDES) - milieu, voix = voix / chantee.taille.coerceAtLeast(1),
            agitation = moyenne { abs(trames[it][24] - trames[maxOf(0, it - RETARD)][24]) },
            niveau = bandes(0, BANDES)
        )
    }

    /** Une montée vue à la trame `i` : le son entre dans la fenêtre avant son milieu. */
    private fun instant(i: Int): Int = ((i * PAS + FENETRE * 0.6f) / cadence * 1_000f).roundToInt()

    /** Montée du son dans les graves, les médiums et les aigus ; [garde] : la part des instruments. */
    private fun flux(garde: Array<FloatArray>? = null): Array<FloatArray> = Array(trames.size) { t ->
        val avant = trames.getOrNull(t - RETARD)
        val ici = trames[t]
        FloatArray(3) { g ->
            var s = 0f
            for (b in COUPES[g] until COUPES[g + 1]) {
                s += maxOf(0f, ici[b] - (avant?.get(b) ?: 0f)) * (garde?.get(t)?.get(b) ?: 1f)
            }
            s / (COUPES[g + 1] - COUPES[g])
        }
    }

    private fun attaques(flux: Array<FloatArray>): List<Attaque> {
        val fps = cadence / PAS
        val autour = (fps * 0.5f).toInt()
        val ecart = (fps * 0.08f).toInt()
        val sortie = ArrayList<Attaque>()
        for (g in 0 until 3) {
            val sommes = FloatArray(flux.size + 1)
            for (t in flux.indices) sommes[t + 1] = sommes[t] + flux[t][g]
            var derniere = -ecart
            for (t in flux.indices) {
                val v = flux[t][g]
                val a = maxOf(0, t - autour)
                val b = minOf(flux.size, t + autour)
                if (v < (sommes[b] - sommes[a]) / (b - a) * 1.6f + 0.045f) continue
                if (t - derniere < ecart) continue
                if ((maxOf(0, t - 3)..minOf(flux.lastIndex, t + 3)).any { flux[it][g] > v }) continue
                derniere = t
                sortie.add(decrire(t, g, v))
            }
        }
        sortie.sortWith(compareBy({ it.ms }, { it.bande }))
        return sortie
    }

    private fun decrire(t: Int, bande: Int, force: Float): Attaque {
        val avant = trames.getOrNull(t - RETARD)
        val ici = trames[t]
        var somme = 0f
        var place = 0f
        for (b in 0 until BANDES) {
            val montee = maxOf(0f, ici[b] - (avant?.get(b) ?: 0f))
            somme += montee
            place += montee * b
        }
        // Tenue : tant que ce registre reste à la moitié de son niveau.
        val depart = (0..2).maxOf { amplitudes.ou((t + it) * 3 + bande) }
        var n = 0
        while (n < 260 && amplitudes.ou((t + 2 + n) * 3 + bande) * 2 >= depart) n++
        return Attaque(
            ms = instant(t),
            bande = bande,
            force = (force * 700f).toInt().coerceIn(0, 255),
            hauteur = (place / maxOf(somme, 1e-6f) / (BANDES - 1) * 255f).toInt().coerceIn(0, 255),
            tenue = (n * PAS / cadence * 1_000f).toInt()
        )
    }

    private fun onde(pas: Int, fort: Float): ByteArray {
        val total = amplitudes.taille / 3
        val parPoint = cadence / PAS * pas / 1_000f
        val n = (total / parPoint).toInt().coerceAtLeast(1)
        return ByteArray(n * 3) { k ->
            val p = k / 3
            val a = (p * parPoint).toInt()
            val b = maxOf(a + 1, ((p + 1) * parPoint).toInt())
            var haut = 0f
            for (t in a until minOf(b, total)) haut = maxOf(haut, amplitudes[t * 3 + k % 3])
            (haut / fort * 255f).roundToInt().toByte()
        }
    }

    /** Empreinte grossière du son : elle ne dépend que de lui, jamais du nom du fichier. */
    private fun graine(): Long {
        var h = -0x340d631b7bdddcdbL
        for (b in 0 until BANDES) {
            var s = 0f
            for (t in trames) s += t[b]
            h = (h xor (s / trames.size * 64f).toLong()) * 0x100000001b3L
        }
        return h xor (h ushr 29)
    }

    /** Niveau intégré : tranches de 400 ms, silences et passages très faibles écartés. */
    private fun lufs(): Float {
        val blocs = (0..tranches.taille - 4).map { i ->
            (tranches[i] + tranches[i + 1] + tranches[i + 2] + tranches[i + 3]) / 4.0
        }
        fun niveau(e: Double) = -0.691 + 10 * log10(maxOf(e, 1e-12))
        val audibles = blocs.filter { niveau(it) > -70 }
        if (audibles.isEmpty()) return CarteMorceau.SILENCE
        val seuil = niveau(audibles.average()) - 10
        return niveau(audibles.filter { niveau(it) > seuil }.average()).toFloat()
    }

    private companion object {
        const val FENETRE = 1_024
        const val LONGUE = 4_096
        const val PAS = 256
        const val RETARD = 2
        /** Trames entre deux écoutes de la voix. */
        const val ECOUTE = 2
        /** Bandes du seul bas du spectre, jusqu'à 160 Hz. */
        const val PROFONDES = 8
        const val BANDES = 32
        const val POINTS_MAX = 24_000L
        val LIMITES = FloatArray(BANDES + 1) { 40f * 250f.pow(it / BANDES.toFloat()) }
        private fun bandeDe(hz: Float) = LIMITES.indexOfFirst { it >= hz * 0.97f }
        val COUPES = intArrayOf(0, bandeDe(500f), bandeDe(4_000f), BANDES)
    }
}

/** Le filtre de la norme : l'oreille entend mieux les aigus et peu l'extrême grave. */
private class FiltreK(echantillonnage: Int) {
    private val b = DoubleArray(3)
    private val a = DoubleArray(4)
    private var x1 = 0.0; private var x2 = 0.0
    private var y1 = 0.0; private var y2 = 0.0
    private var z1 = 0.0; private var z2 = 0.0

    init {
        var k = tan(PI * 1681.974450955533 / echantillonnage)
        val vh = 10.0.pow(3.999843853973347 / 20)
        val vb = vh.pow(0.4996667741545416)
        var q = 0.7071752369554196
        var n = 1 + k / q + k * k
        b[0] = (vh + vb * k / q + k * k) / n
        b[1] = 2 * (k * k - vh) / n
        b[2] = (vh - vb * k / q + k * k) / n
        a[0] = 2 * (k * k - 1) / n
        a[1] = (1 - k / q + k * k) / n
        k = tan(PI * 38.13547087602444 / echantillonnage)
        q = 0.5003270373238773
        n = 1 + k / q + k * k
        a[2] = 2 * (k * k - 1) / n
        a[3] = (1 - k / q + k * k) / n
    }

    /** Plus haute valeur vue depuis le début. */
    var crete = 0f
        private set

    /** Filtre [n] échantillons, un sur [pas] à partir de [debut], et rend leur énergie. */
    fun passer(source: FloatArray, debut: Int, pas: Int, n: Int): Double {
        val b0 = b[0]; val b1 = b[1]; val b2 = b[2]
        val a0 = a[0]; val a1 = a[1]; val a2 = a[2]; val a3 = a[3]
        var x1 = x1; var x2 = x2; var y1 = y1; var y2 = y2; var z1 = z1; var z2 = z2
        var haut = crete
        var energie = 0.0
        var i = debut
        val fin = debut + n * pas
        while (i < fin) {
            var v = source[i]
            if (!v.isFinite()) v = 0f
            val m = if (v < 0) -v else v
            if (m > haut) haut = m
            val x = v.toDouble()
            val y = b0 * x + b1 * x1 + b2 * x2 - a0 * y1 - a1 * y2
            x2 = x1; x1 = x
            val z = y - 2 * y1 + y2 - a2 * z1 - a3 * z2
            y2 = y1; y1 = y
            z2 = z1; z1 = z
            energie += z * z
            i += pas
        }
        this.x1 = x1; this.x2 = x2; this.y1 = y1; this.y2 = y2; this.z1 = z1; this.z2 = z2
        crete = haut
        return energie
    }
}

/** Des nombres qui s'accumulent sans être emballés un par un. */
internal class ListeFlottants {
    private var donnees = FloatArray(4_096)
    var taille = 0
        private set

    fun ajouter(v: Float) {
        if (taille == donnees.size) donnees = donnees.copyOf(taille * 2)
        donnees[taille++] = v
    }

    operator fun get(i: Int): Float = donnees[i]
    fun ou(i: Int): Float = if (i in 0 until taille) donnees[i] else 0f
}

/** Tempo par autocorrélation, avec préférence autour de 120, et confiance de 0 à 1. */
internal fun tempo(attaques: FloatArray, fps: Float): Pair<Float, Float> {
    val n = attaques.size
    if (n < 16) return 0f to 0f
    val moyenne = attaques.average().toFloat()
    val x = FloatArray(n) { attaques[it] - moyenne }
    var energie = 0f
    for (v in x) energie += v * v
    energie /= n
    if (energie < 1e-9f) return 0f to 0f
    // Chaque décalage sert à plusieurs tempos : on ne le calcule qu'une fois.
    val connus = HashMap<Int, Float>()
    fun accord(l: Int): Float = connus.getOrPut(l) {
        if (l <= 0 || l + 8 >= n) 0f else {
            var s = 0f
            for (i in 0 until n - l) s += x[i] * x[i + l]
            s / (n - l)
        }
    }
    var meilleur = 0f
    var bpm = 0f
    var confiance = 0f
    var essai = 60f
    while (essai <= 200f) {
        val l = fps * 60f / essai
        var score = 0f
        for (k in 1..4) {
            val p = l * k
            val i = p.toInt()
            val f = p - i
            score += (accord(i) * (1 - f) + accord(i + 1) * f) / k
        }
        val gout = exp(-0.5f * (log2(essai / 120f) / 0.7f).pow(2))
        if (score * gout > meilleur) {
            meilleur = score * gout
            bpm = essai
            confiance = (score / (energie * 2.08f)).coerceIn(0f, 1f)
        }
        essai += 0.5f
    }
    // Le tempo double l'emporte si les attaques y sont presque aussi régulières.
    fun a(b: Float) = accord((fps * 60f / b).roundToInt())
    if (bpm in 1f..100f && a(bpm * 2) > a(bpm) * 0.85f) bpm *= 2
    return bpm to confiance
}

/** La suite de temps qui passe au mieux par les attaques en gardant l'écart [periode]. */
internal fun suivreLesTemps(attaques: FloatArray, periode: Float): IntArray {
    val n = attaques.size
    if (periode < 4f || n < periode * 2) return IntArray(0)
    val ecart = sqrt(attaques.fold(0f) { s, v -> s + v * v } / n).coerceAtLeast(1e-6f)
    val score = FloatArray(n)
    val venu = IntArray(n) { -1 }
    val loin = (periode * 2).toInt()
    val pres = (periode / 2).toInt().coerceAtLeast(1)
    val peine = FloatArray(loin + 1) { d -> if (d < pres) 0f else 100f * ln(d / periode).pow(2) }
    for (t in 0 until n) {
        var mieux = 0f
        for (d in pres..minOf(loin, t)) {
            val s = score[t - d] - peine[d]
            if (s > mieux) {
                mieux = s
                venu[t] = t - d
            }
        }
        score[t] = attaques[t] / ecart + mieux
    }
    var t = (maxOf(0, n - periode.toInt()) until n).maxBy { score[it] }
    val temps = ArrayList<Int>()
    while (t >= 0) {
        temps.add(t)
        t = venu[t]
    }
    return temps.reversed().toIntArray()
}
