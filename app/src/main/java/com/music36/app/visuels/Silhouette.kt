package com.music36.app.visuels

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cbrt
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.ln
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * La silhouette du sujet d'une image, trouvée sans modèle ni connexion, comme dans 36MusicPC : le fond
 * se reconnaît aux couleurs des bords, puis deux répartitions de couleurs se disputent les points.
 */
class Silhouette(
    val largeur: Int, val hauteur: Int,
    /**
     * Quatre nombres par point : distance au contour (en hauteurs d'image, négative dedans), cosinus et
     * sinus de la place sur le contour, force des arêtes.
     */
    val champ: FloatArray,
    /** Longueur du contour, en hauteurs d'image. Zéro : aucun sujet net. */
    val longueur: Float,
    val centreX: Float, val centreY: Float
) {
    companion object {
        /** Le plus grand côté de l'image étudiée. */
        const val COTE = 288

        /** [points] en 0xAARRGGBB, image déjà réduite à [COTE] au plus. */
        fun chercher(points: IntArray, l: Int, h: Int): Silhouette = Recherche(points, l, h).faire()
    }
}

private class Recherche(private val points: IntArray, private val l: Int, private val h: Int) {
    private val n = l * h
    private val clarte = FloatArray(n)
    private val rouge = FloatArray(n)
    private val jaune = FloatArray(n)

    private fun couleurs() {
        val lineaire = FloatArray(256) { (it / 255f).pow(2.2f) }
        for (i in 0 until n) {
            val p = points[i]
            val r = lineaire[p ushr 16 and 0xFF]
            val g = lineaire[p ushr 8 and 0xFF]
            val b = lineaire[p and 0xFF]
            val x = cbrt(0.4122f * r + 0.5363f * g + 0.0515f * b)
            val y = cbrt(0.2119f * r + 0.6807f * g + 0.1074f * b)
            val z = cbrt(0.0883f * r + 0.2817f * g + 0.6300f * b)
            clarte[i] = 0.2105f * x + 0.7936f * y - 0.0041f * z
            // Les teintes comptent davantage que la clarté : une ombre n'est pas un objet.
            rouge[i] = 1.8f * (1.9780f * x - 2.4286f * y + 0.4506f * z)
            jaune[i] = 1.8f * (0.0259f * x + 0.7828f * y - 0.8087f * z)
        }
    }

    private fun ecart(i: Int, j: Int): Float {
        val a = clarte[i] - clarte[j]
        val b = rouge[i] - rouge[j]
        val c = jaune[i] - jaune[j]
        return a * a + b * b + c * c
    }

    private fun flouter(v: FloatArray, r: Int): FloatArray {
        var ici = v.copyOf()
        var la = FloatArray(n)
        repeat(2) {
            for (sens in 0..1) {
                val pas = if (sens == 0) 1 else l
                val long = if (sens == 0) l else h
                val lignes = if (sens == 0) h else l
                val saut = if (sens == 0) l else 1
                for (k in 0 until lignes) {
                    val base = k * saut
                    var somme = 0f
                    for (i in -r..r) somme += ici[base + i.coerceIn(0, long - 1) * pas]
                    for (i in 0 until long) {
                        la[base + i * pas] = somme / (2 * r + 1)
                        somme += ici[base + (i + r + 1).coerceAtMost(long - 1) * pas] -
                            ici[base + (i - r).coerceAtLeast(0) * pas]
                    }
                }
                val t = ici
                ici = la
                la = t
            }
        }
        return ici
    }

    /** Couleurs principales du pourtour, sans le bas : le sujet y touche souvent. */
    private fun pourtour(): List<FloatArray> {
        val m = (minOf(l, h) / 24).coerceAtLeast(2)
        val bord = ArrayList<Int>()
        for (y in 0 until h) for (x in 0 until l) {
            if (y < m || ((x < m || x >= l - m) && y < h * 9 / 10)) bord.add(y * l + x)
        }
        fun lire(i: Int) = floatArrayOf(clarte[i], rouge[i], jaune[i])
        fun d(i: Int, c: FloatArray): Float {
            val a = clarte[i] - c[0]
            val b = rouge[i] - c[1]
            val e = jaune[i] - c[2]
            return a * a + b * b + e * e
        }
        val centres = arrayListOf(lire(bord[bord.size / 2]))
        while (centres.size < 7) {
            var loin = -1f
            var ou = bord[0]
            for (k in bord.indices step 3) {
                val v = centres.minOf { d(bord[k], it) }
                if (v > loin) { loin = v; ou = bord[k] }
            }
            centres.add(lire(ou))
        }
        val compte = IntArray(7)
        repeat(8) {
            val sommes = Array(7) { FloatArray(3) }
            compte.fill(0)
            for (i in bord) {
                var mieux = 0
                var pres = Float.MAX_VALUE
                for (c in 0 until 7) {
                    val v = d(i, centres[c])
                    if (v < pres) { pres = v; mieux = c }
                }
                sommes[mieux][0] += clarte[i]
                sommes[mieux][1] += rouge[i]
                sommes[mieux][2] += jaune[i]
                compte[mieux]++
            }
            for (c in 0 until 7) if (compte[c] > 0) {
                for (k in 0 until 3) centres[c][k] = sommes[c][k] / compte[c]
            }
        }
        val moindre = bord.size / 40
        return centres.filterIndexed { c, _ -> compte[c] > moindre }
    }

    /** Le masque du sujet, et la netteté du résultat, de 0 à 1. */
    private fun separer(): Pair<FloatArray, Float> {
        val fond = pourtour()
        val brut = FloatArray(n) { i ->
            var pres = Float.MAX_VALUE
            for (c in fond) {
                val a = clarte[i] - c[0]
                val b = rouge[i] - c[1]
                val e = jaune[i] - c[2]
                val v = a * a + b * b + e * e
                if (v < pres) pres = v
            }
            sqrt(pres)
        }
        val loin = flouter(brut, 2)
        val haut = loin.sortedArray()[n * 95 / 100].coerceAtLeast(0.02f)
        val place = FloatArray(n) { i ->
            val x = (i % l) / l.toFloat() - 0.5f
            val y = (i / l) / h.toFloat() - 0.55f
            exp(-(x * x) / 0.09f - (y * y) / 0.22f)
        }
        val p = FloatArray(n) { ((loin[it] / haut) * (0.35f + 0.85f * place[it])).coerceIn(0.02f, 0.98f) }
        // Ressemblance entre voisins : une frontière suit les arêtes de l'image.
        val pas = intArrayOf(1, l, l + 1, l - 1)
        var somme = 0f
        for (i in 0 until n - 1 step 5) somme += ecart(i, i + 1)
        val beta = 1f / (2f * somme / (n / 5)).coerceAtLeast(1e-6f)
        val liens = Array(4) { k ->
            FloatArray(n) { i -> if (i + pas[k] < n) exp(-beta * ecart(i, i + pas[k])) else 0f }
        }
        fun rang(v: Float, a: Float, b: Float) = (((v - a) / (b - a)).coerceIn(0f, 0.999f) * CASES).toInt()
        val cases = IntArray(n) {
            rang(clarte[it], 0f, 1f) * CASES * CASES + rang(rouge[it], -0.45f, 0.45f) * CASES +
                rang(jaune[it], -0.45f, 0.45f)
        }
        val total = CASES * CASES * CASES
        val penche = FloatArray(n)
        val force = FloatArray(n)
        repeat(5) {
            var dedans = FloatArray(total) { 1e-4f }
            var dehors = FloatArray(total) { 1e-4f }
            for (i in 0 until n) {
                val q = ((p[i] - 0.5f) * 3f + 0.5f).coerceIn(0f, 1f)
                dedans[cases[i]] += q
                dehors[cases[i]] += 1f - q
            }
            // Deux teintes voisines votent ensemble.
            for (s in intArrayOf(1, CASES, CASES * CASES)) {
                fun lisser(v: FloatArray) = FloatArray(total) {
                    v[it] * 0.5f + (v[maxOf(0, it - s)] + v[minOf(total - 1, it + s)]) * 0.25f
                }
                dedans = lisser(dedans)
                dehors = lisser(dehors)
            }
            val a = dedans.sum()
            val b = dehors.sum()
            for (i in 0 until n) {
                val c = cases[i]
                penche[i] = ln((dedans[c] / a) / (dehors[c] / b)).coerceIn(-3f, 3f) + 1.6f * (place[i] - 0.42f)
            }
            repeat(24) {
                penche.copyInto(force)
                for (k in 0 until 4) {
                    val lien = liens[k]
                    val s = pas[k]
                    for (i in 0 until n - s) {
                        val f = lien[i] * 1.5f
                        force[i] += f * (2f * p[i + s] - 1f)
                        force[i + s] += f * (2f * p[i] - 1f)
                    }
                }
                for (i in 0 until n) p[i] = 1f / (1f + exp(-force[i]))
            }
        }
        val garde = grandesTaches(flouter(p, 2))
        return garde to juger(garde)
    }

    /** Un sujet net tient en un bloc, touche peu les bords et tranche sur ce qui l'entoure. */
    private fun juger(garde: FloatArray): Float {
        val aire = garde.count { it > 0.5f } / n.toFloat()
        var dessus = 0
        var bords = 0
        for (i in 0 until n) {
            val x = i % l
            val y = i / l
            if (y == 0 || ((x == 0 || x == l - 1) && y < h * 9 / 10)) {
                bords++
                if (garde[i] > 0.5f) dessus++
            }
        }
        var somme = 0f
        var nets = 0
        var m = 0
        for (y in 4 until h - 4) for (x in 4 until l - 4) {
            val i = y * l + x
            for (s in intArrayOf(1, l)) if ((garde[i] > 0.5f) != (garde[i + s] > 0.5f)) {
                val d = sqrt(ecart(i - 3 * s, i + 4 * s))
                somme += d
                if (d > 0.09f) nets++
                m++
            }
        }
        val mm = maxOf(m, 1).toFloat()
        val compact = 12.57f * aire * n / (m.toFloat() * m).coerceAtLeast(1f)
        fun part(v: Float, a: Float, b: Float) = ((v - a) / (b - a)).coerceIn(0f, 1f)
        return if (compact <= 0.055f) 0f else part(aire, 0.015f, 0.04f) * part(aire, 0.62f, 0.5f) *
            part(dessus / bords.toFloat(), 0.30f, 0.16f) * part(somme / mm, 0.05f, 0.11f) *
            part(nets / mm, 0.60f, 0.72f)
    }

    /** Numérote les taches de [dedans] ; rend les numéros, leurs tailles et si elles touchent un bord. */
    private fun taches(dedans: BooleanArray): Triple<IntArray, List<Int>, List<Boolean>> {
        val numero = IntArray(n)
        val tailles = arrayListOf(0)
        val aubord = arrayListOf(false)
        val pile = IntArray(n)
        for (depart in 0 until n) {
            if (numero[depart] != 0 || !dedans[depart]) continue
            val k = tailles.size
            var taille = 0
            var bord = false
            var haut = 0
            pile[haut++] = depart
            numero[depart] = k
            while (haut > 0) {
                val i = pile[--haut]
                val x = i % l
                val y = i / l
                taille++
                bord = bord || x == 0 || y == 0 || x == l - 1 || y == h - 1
                if (x > 0 && numero[i - 1] == 0 && dedans[i - 1]) { numero[i - 1] = k; pile[haut++] = i - 1 }
                if (x + 1 < l && numero[i + 1] == 0 && dedans[i + 1]) { numero[i + 1] = k; pile[haut++] = i + 1 }
                if (y > 0 && numero[i - l] == 0 && dedans[i - l]) { numero[i - l] = k; pile[haut++] = i - l }
                if (y + 1 < h && numero[i + l] == 0 && dedans[i + l]) { numero[i + l] = k; pile[haut++] = i + l }
            }
            tailles.add(taille)
            aubord.add(bord)
        }
        return Triple(numero, tailles, aubord)
    }

    /** Garde les grandes taches et bouche leurs trous. */
    private fun grandesTaches(p: FloatArray): FloatArray {
        val (id, tailles, _) = taches(BooleanArray(n) { p[it] > 0.5f })
        val max = tailles.max()
        val garde = BooleanArray(n) { id[it] > 0 && tailles[id[it]] * 4 >= max }
        val (vide, vides, bords) = taches(BooleanArray(n) { !garde[it] })
        return FloatArray(n) {
            val k = vide[it]
            if (garde[it] || (k > 0 && !bords[k] && vides[k] < n / 30)) 1f else 0f
        }
    }

    /** Suit chaque contour dans l'ordre. */
    private fun suivre(dedans: BooleanArray): List<IntArray> {
        val dx = intArrayOf(1, 1, 0, -1, -1, -1, 0, 1)
        val dy = intArrayOf(0, 1, 1, 1, 0, -1, -1, -1)
        fun la(x: Int, y: Int) = x in 0 until l && y in 0 until h && dedans[y * l + x]
        val vus = BooleanArray(n)
        val tous = ArrayList<IntArray>()
        val trace = IntArray(n)
        for (y in 0 until h) for (x in 0 until l) {
            if (!la(x, y) || la(x - 1, y) || vus[y * l + x]) continue
            var cx = x
            var cy = y
            var sens = 6
            var long = 0
            while (long < n) {
                vus[cy * l + cx] = true
                trace[long++] = cy * l + cx
                val d = (0 until 8).map { (sens + 6 + it) % 8 }.firstOrNull { la(cx + dx[it], cy + dy[it]) } ?: break
                cx += dx[d]
                cy += dy[d]
                sens = d
                if (cx == x && cy == y) break
            }
            if (long > 40) tous.add(trace.copyOf(long))
        }
        return tous
    }

    fun faire(): Silhouette {
        couleurs()
        // Une image détourée donne sa silhouette sans rien deviner.
        val clairs = points.count { it ushr 24 < 100 } / n.toFloat()
        val (masque, note) = if (clairs in 0.03f..0.97f) {
            FloatArray(n) { if (points[it] ushr 24 > 127) 1f else 0f } to 1f
        } else separer()
        val doux = flouter(masque, 2)
        val dedans = BooleanArray(n) { doux[it] > 0.5f }
        val champ = FloatArray(n * 4)
        for (i in 0 until n) {
            champ[i * 4] = 1f
            champ[i * 4 + 1] = 1f
            champ[i * 4 + 3] = arete(i)
        }
        val contours = if (note > 0.25f) suivre(dedans) else emptyList()
        val total = contours.sumOf { it.size }
        if (total < 60) return Silhouette(l, h, champ, 0f, l / h.toFloat() / 2f, 0.5f)
        // Chaque point reçoit le contour le plus proche, par propagations croisées.
        val pres = IntArray(n) { -1 }
        val rang = FloatArray(n)
        var compte = 0
        for (c in contours) for (i in c) {
            pres[i] = i
            rang[i] = compte++ / total.toFloat()
        }
        fun cout(i: Int, c: Int): Int {
            val a = i % l - c % l
            val b = i / l - c / l
            return a * a + b * b
        }
        val vx = intArrayOf(-1, 0, -1, 1, 1, 0, 1, -1)
        val vy = intArrayOf(0, -1, -1, -1, 0, 1, 1, 1)
        repeat(2) {
            for (retour in 0..1) for (q in 0 until n) {
                val i = if (retour == 1) n - 1 - q else q
                val x = i % l
                val y = i / l
                for (k in 0 until 8) {
                    val a = x + vx[k]
                    val b = y + vy[k]
                    if (a < 0 || b < 0 || a >= l || b >= h) continue
                    val c = pres[b * l + a]
                    if (c >= 0 && (pres[i] < 0 || cout(i, c) < cout(i, pres[i]))) pres[i] = c
                }
            }
        }
        var cx = 0f
        var cy = 0f
        var aire = 0
        for (i in 0 until n) {
            val c = pres[i]
            val d = sqrt(cout(i, c).toFloat()) / h
            val a = rang[c] * 2f * PI.toFloat()
            champ[i * 4] = if (dedans[i]) -d else d
            champ[i * 4 + 1] = cos(a)
            champ[i * 4 + 2] = sin(a)
            if (dedans[i]) {
                cx += i % l
                cy += i / l
                aire++
            }
        }
        lisser(champ, l, h)
        val s = h * maxOf(aire, 1).toFloat()
        return Silhouette(l, h, champ, total / h.toFloat(), cx / s, cy / s)
    }

    private fun arete(i: Int): Float {
        val x = i % l
        val y = i / l
        if (x == 0 || y == 0 || x + 1 == l || y + 1 == h) return 0f
        val c = clarte
        val a = c[i - l - 1]; val b = c[i - l]; val d = c[i - l + 1]
        val e = c[i - 1]; val f = c[i + 1]
        val g = c[i + l - 1]; val j = c[i + l]; val k = c[i + l + 1]
        val gx = d + 2f * f + k - a - 2f * e - g
        val gy = g + 2f * j + k - a - 2f * b - d
        return if (abs(gx) + abs(gy) == 0f) 0f else sqrt(gx * gx + gy * gy)
    }

    /** Les distances sautent d'un point à l'autre du contour : sans cela, un mot caché derrière aurait un bord en escalier. */
    private fun lisser(champ: FloatArray, l: Int, h: Int) {
        val d = FloatArray(l * h) { champ[it * 4] }
        for (y in 1 until h - 1) for (x in 1 until l - 1) {
            val i = y * l + x
            champ[i * 4] = (4 * d[i] + 2 * (d[i - 1] + d[i + 1] + d[i - l] + d[i + l]) +
                d[i - l - 1] + d[i - l + 1] + d[i + l - 1] + d[i + l + 1]) / 16
        }
    }

    private companion object { const val CASES = 14 }
}
