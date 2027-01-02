package com.music36.app.visuels

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Path
import android.util.Half
import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.hypot
import kotlin.math.sqrt

/**
 * Une lettre : [milieu] et [demi] taille de sa case, en cadratins depuis le milieu du mot, vers le bas ;
 * puis le coin et la taille de cette case dans la planche, de 0 à 1.
 */
class Lettre(
    val x: Float, val y: Float, val demiX: Float, val demiY: Float,
    val u: Float, val v: Float, val largeur: Float, val hauteur: Float
)

/**
 * Un mot prêt à dessiner. Chaque lettre est une carte des distances à son contour : un trait, une lueur ou
 * une épaisseur se calculent alors à toute taille, sans rien perdre de sa netteté.
 */
class Planche(
    val largeur: Int, val hauteur: Int,
    /** En cadratins, négatives dans la lettre, sur 16 bits. */
    val distances: ShortArray,
    /** Les lettres du mot, puis celles de réserve, pour les effets qui brouillent le texte. */
    val lettres: List<Lettre>, val reserve: Int,
    /** Le mot entier, en cadratins. */
    val large: Float, val haut: Float, val lignes: Int
) {
    /** Par ligne : milieu, demi-hauteur, bord gauche, colonnes par cadratin. */
    val rangees = FloatArray(LIGNES * 4)
    /** La lettre la plus proche de chaque colonne, un octet chacune : le shader n'en essaie que trois. */
    val colonnes = IntArray(LIGNES * COLONNES / 4)

    private fun reperer(fins: List<Int>) {
        var de = 0
        for ((rang, fin) in fins.withIndex()) {
            val ligne = lettres.subList(de, fin)
            val gauche = ligne.minOf { it.x - it.demiX }
            val droite = ligne.maxOf { it.x + it.demiX }
            val dessus = ligne.minOf { it.y - it.demiY }
            val dessous = ligne.maxOf { it.y + it.demiY }
            val pas = (droite - gauche).coerceAtLeast(0.01f) / COLONNES
            rangees[rang * 4] = (dessus + dessous) / 2
            rangees[rang * 4 + 1] = (dessous - dessus) / 2
            rangees[rang * 4 + 2] = gauche
            rangees[rang * 4 + 3] = 1f / pas
            for (c in 0 until COLONNES) {
                val x = gauche + (c + 0.5f) * pas
                val proche = ligne.indices.minBy { abs(x - ligne[it].x) - ligne[it].demiX }
                val ou = rang * COLONNES + c
                colonnes[ou / 4] = colonnes[ou / 4] or ((de + proche) shl (ou % 4 * 8))
            }
            de = fin
        }
    }

    companion object {
        const val LIGNES = 3
        private const val COLONNES = 64
        /** Lettres d'un mot, au plus, et lettres de réserve : la place qu'elles ont dans le shader. */
        const val PLUS = 32
        const val RESERVE = 8
        private const val BROUILLE = "#%&@X78?"
        /** Marge autour d'une lettre dans sa case, en cadratins. */
        private const val MARGE = 0.14f
        private const val LARGE = 2_048
        private const val INTERLIGNE = 0.95f
        private const val ESPACE = 0.28f

        /**
         * Prépare [texte] en [lignes] lignes au plus, pour une image de proportions [format]. `null` s'il ne
         * contient rien de dessinable. ⚠️ Long : jamais sur le fil d'OpenGL.
         */
        fun preparer(
            c: Context, texte: String, police: Int, lignes: Int, brouille: Boolean, format: Float
        ): Planche? {
            val points = texte.codePoints().toArray().filter { !Character.isISOControl(it) }.take(PLUS + 8)
            val pinceaux = HashMap<Int, android.graphics.Paint>()
            val connues = HashMap<Long, Pair<Trace?, Float>>()
            fun lettre(rang: Int, code: Int): Pair<Trace?, Float> {
                val n = policeDeLaLettre(police, rang)
                return connues.getOrPut(n.toLong() shl 32 or code.toLong()) {
                    val p = pinceaux.getOrPut(n) { POLICES[n].pinceau(c) }
                    val s = String(Character.toChars(code))
                    val avance = p.measureText(s) / Police.CORPS + 1.6f * POLICES[n].grossi + POLICES[n].ecart
                    val dessin = Path().also { p.getTextPath(s, 0, s.length, 0f, 0f, it) }
                    val t = Trace.de(dessin, 1f / Police.CORPS, POLICES[n].grossi)
                    t to if (t == null) avance.coerceAtLeast(0.2f) else avance
                }
            }
            val mots = String(points.toIntArray(), 0, points.size).split(' ', '\u00a0').filter { it.isNotEmpty() }
            val tailles = mots.map { m -> m.codePoints().toArray().withIndex().sumOf { (i, p) -> lettre(i, p).second.toDouble() }.toFloat() }
            val coupe = couper(tailles, lignes.coerceIn(1, LIGNES), format)

            class Posee(val trace: Trace, var x: Float, var y: Float)
            val posees = ArrayList<Posee>()
            val fins = ArrayList<Int>()
            var large = 0f
            var premier = 0
            for ((rang, combien) in coupe.withIndex()) {
                val de = posees.size
                var x = 0f
                var i = 0
                for (m in premier until premier + combien) {
                    if (m > premier) {
                        x += ESPACE
                        i++
                    }
                    for (p in mots[m].codePoints().toArray()) {
                        val (t, avance) = lettre(i++, p)
                        if (t != null && posees.size < PLUS) posees += Posee(t, x, rang * INTERLIGNE)
                        x += avance
                    }
                }
                premier += combien
                if (posees.size == de) continue
                // Centrage sur ce qui se voit, pas sur les blancs des bords.
                val ligne = posees.subList(de, posees.size)
                val gauche = ligne.first().let { it.x + it.trace.gauche }
                val droite = ligne.last().let { it.x + it.trace.droite }
                large = maxOf(large, droite - gauche)
                ligne.forEach { it.x -= (gauche + droite) / 2 }
                fins += posees.size
            }
            if (posees.isEmpty()) return null
            val dessus = posees.minOf { it.y + it.trace.dessus }
            val dessous = posees.maxOf { it.y + it.trace.dessous }
            posees.forEach { it.y -= (dessus + dessous) / 2 }
            val vues = posees.size
            if (brouille) for ((i, s) in BROUILLE.withIndex()) {
                val t = lettre(i, s.code).first ?: continue
                posees += Posee(t, -(t.gauche + t.droite) / 2, -(t.dessus + t.dessous) / 2)
            }

            // Un mot court s'affiche en plus grand : ses lettres sont plus fines.
            val finesse = if (vues <= 6) 256f else if (vues <= 12) 192f else 144f
            val traces = posees.map { it.trace }.distinct()
            class Case(val x: Int, val y: Int, val l: Int, val h: Int)
            val cases = HashMap<Trace, Case>()
            var x = 0
            var y = 0
            var haut = 0
            var bout = 0
            for (t in traces) {
                val l = ceil((t.droite - t.gauche + 2 * MARGE) * finesse).toInt().coerceAtMost(LARGE)
                val h = ceil((t.dessous - t.dessus + 2 * MARGE) * finesse).toInt().coerceAtMost(LARGE)
                if (x + l > LARGE) {
                    x = 0
                    y += haut
                    haut = 0
                }
                cases[t] = Case(x, y, l, h)
                x += l
                haut = maxOf(haut, h)
                bout = maxOf(bout, x)
            }
            val bas = (y + haut).coerceAtLeast(1)
            val d = ShortArray(bout * bas) { LOIN }
            for (t in traces) cases[t]!!.let { t.mesurer(d, bout, it.x, it.y, it.l, it.h, finesse, MARGE) }
            val lettres = posees.map {
                val k = cases[it.trace]!!
                val demiX = k.l / finesse / 2
                val demiY = k.h / finesse / 2
                Lettre(
                    it.x + it.trace.gauche - MARGE + demiX, it.y + it.trace.dessus - MARGE + demiY, demiX, demiY,
                    k.x / bout.toFloat(), k.y / bas.toFloat(), k.l / bout.toFloat(), k.h / bas.toFloat()
                )
            }
            return Planche(bout, bas, d, lettres, posees.size - vues, large, dessous - dessus, fins.size)
                .also { it.reperer(fins) }
        }

        private val LOIN = Half.toHalf(1f)

        /** Combien de mots sur chaque ligne, pour que les lettres soient les plus grandes possible. */
        internal fun couper(tailles: List<Float>, plus: Int, format: Float): List<Int> {
            val n = tailles.size
            if (n == 0) return emptyList()
            fun large(de: Int, a: Int): Float = (de until a).fold(-ESPACE) { s, i -> s + tailles[i] + ESPACE }
            var mieux = 0f
            var choix = listOf(n)
            for (combien in 1..minOf(n, plus)) for (a in 1..n) for (b in a..n) {
                val bouts = listOf(0 to a, a to b, b to n).filter { it.second > it.first }
                if (bouts.size != combien) continue
                val plusLarge = bouts.maxOf { large(it.first, it.second) }.coerceAtLeast(0.1f)
                val taille = minOf(0.84f * format / plusLarge, 0.42f / (0.72f + INTERLIGNE * (combien - 1)))
                if (taille > mieux * 1.12f) {
                    mieux = taille
                    choix = bouts.map { it.second - it.first }
                }
            }
            return choix
        }
    }
}

/** Le contour d'une lettre en petits segments : tous, ceux qui se voient, et son cadre en cadratins. */
internal class Trace(private val tous: FloatArray, private val grossi: Float) {
    private val bords = visibles(tous)
    val gauche: Float
    val droite: Float
    val dessus: Float
    val dessous: Float

    init {
        var g = Float.MAX_VALUE
        var d = -Float.MAX_VALUE
        var h = Float.MAX_VALUE
        var b = -Float.MAX_VALUE
        for (i in tous.indices step 2) {
            g = minOf(g, tous[i])
            d = maxOf(d, tous[i])
            h = minOf(h, tous[i + 1])
            b = maxOf(b, tous[i + 1])
        }
        gauche = g - grossi
        droite = d + grossi
        dessus = h - grossi
        dessous = b + grossi
    }

    /** Écrit les distances d'une case de [l] sur [h] points, à [finesse] points par cadratin. */
    @SuppressLint("HalfFloat") // Le tableau part tel quel vers la carte graphique.
    fun mesurer(vers: ShortArray, large: Int, x0: Int, y0: Int, l: Int, h: Int, finesse: Float, marge: Float) {
        fun px(x: Float) = gauche - marge + x / finesse
        fun py(y: Float) = dessus - marge + y / finesse
        val ligne = FloatArray(l)
        val proches = Array((l + PAVE - 1) / PAVE) { FloatArray(bords.size) }
        val combien = IntArray(proches.size)
        val croisees = ArrayList<Pair<Float, Int>>()
        for (y in 0 until h) {
            if (y % PAVE == 0) for (k in proches.indices) {
                // Seuls les traits proches de ce pavé peuvent être les plus proches d'un de ses points.
                val mx = px((k * PAVE + PAVE / 2).toFloat())
                val my = py((y + PAVE / 2).toFloat())
                var moins = Float.MAX_VALUE
                for (i in bords.indices step 4) moins = minOf(moins, carre(mx, my, bords, i))
                val portee = sqrt(moins) + 1.5f * PAVE / finesse
                var n = 0
                for (i in bords.indices step 4) if (carre(mx, my, bords, i) <= portee * portee) {
                    bords.copyInto(proches[k], n, i, i + 4)
                    n += 4
                }
                combien[k] = n
            }
            val ici = py(y + 0.5f)
            for (x in 0 until l) {
                val p = proches[x / PAVE]
                val a = px(x + 0.5f)
                var m = Float.MAX_VALUE
                var i = 0
                while (i < combien[x / PAVE]) {
                    m = minOf(m, carre(a, ici, p, i))
                    i += 4
                }
                ligne[x] = sqrt(m)
            }
            // Dans la lettre, le contour tourne autour du point.
            croisees.clear()
            for (i in tous.indices step 4) if ((tous[i + 1] <= ici) != (tous[i + 3] <= ici)) {
                val x = tous[i] + (ici - tous[i + 1]) / (tous[i + 3] - tous[i + 1]) * (tous[i + 2] - tous[i])
                croisees += x to if (tous[i + 3] > tous[i + 1]) 1 else -1
            }
            croisees.sortBy { it.first }
            var k = 0
            var tours = 0
            for (x in 0 until l) {
                while (k < croisees.size && croisees[k].first <= px(x + 0.5f)) tours += croisees[k++].second
                val d = (if (tours != 0) -ligne[x] else ligne[x]) - grossi
                vers[(y0 + y) * large + x0 + x] = Half.toHalf(d)
            }
        }
    }

    companion object {
        private const val PAVE = 16

        /** [echelle] ramène le tracé en cadratins. `null` si la lettre ne se trace pas : espace, émoji. */
        fun de(p: Path, echelle: Float, grossi: Float): Trace? {
            if (p.isEmpty) return null
            val v = p.approximate(0.5f)
            val s = ArrayList<Float>(v.size * 2)
            var i = 3
            while (i + 2 < v.size) {
                // Deux points au même rang du parcours : on lève le crayon.
                val saute = v[i] == v[i - 3]
                if (!saute && (v[i + 1] != v[i - 2] || v[i + 2] != v[i - 1])) {
                    s += v[i - 2] * echelle
                    s += v[i - 1] * echelle
                    s += v[i + 1] * echelle
                    s += v[i + 2] * echelle
                }
                i += 3
            }
            return if (s.size < 12) null else Trace(s.toFloatArray(), grossi)
        }

        private fun carre(px: Float, py: Float, s: FloatArray, i: Int): Float {
            val dx = s[i + 2] - s[i]
            val dy = s[i + 3] - s[i + 1]
            val vx = px - s[i]
            val vy = py - s[i + 1]
            val t = ((vx * dx + vy * dy) / (dx * dx + dy * dy).coerceAtLeast(1e-12f)).coerceIn(0f, 1f)
            val a = vx - t * dx
            val b = vy - t * dy
            return a * a + b * b
        }

        private fun dedans(s: FloatArray, x: Float, y: Float): Boolean {
            var tours = 0
            for (i in s.indices step 4) if ((s[i + 1] <= y) != (s[i + 3] <= y)) {
                val ou = s[i] + (y - s[i + 1]) / (s[i + 3] - s[i + 1]) * (s[i + 2] - s[i])
                if (ou > x) tours += if (s[i + 3] > s[i + 1]) 1 else -1
            }
            return tours != 0
        }

        /**
         * Certaines polices sont faites de traits qui se recouvrent : les bords cachés à l'intérieur ne
         * comptent pas, sinon une couture traverserait la lettre.
         */
        internal fun visibles(s: FloatArray): FloatArray {
            val gardes = ArrayList<Float>(s.size)
            val coupes = ArrayList<Float>()
            for (i in s.indices step 4) {
                val dx = s[i + 2] - s[i]
                val dy = s[i + 3] - s[i + 1]
                coupes.clear()
                coupes += 0f
                coupes += 1f
                for (k in s.indices step 4) {
                    val ex = s[k + 2] - s[k]
                    val ey = s[k + 3] - s[k + 1]
                    val aire = dx * ey - dy * ex
                    if (abs(aire) < 1e-9f) continue
                    val vx = s[k] - s[i]
                    val vy = s[k + 1] - s[i + 1]
                    val t = (vx * ey - vy * ex) / aire
                    val u = (vx * dy - vy * dx) / aire
                    if (t > 0.001f && t < 0.999f && u >= -0.001f && u <= 1.001f) coupes += t
                }
                coupes.sort()
                val long = hypot(dx, dy).coerceAtLeast(1e-6f)
                val nx = dy / long * 0.0005f
                val ny = -dx / long * 0.0005f
                for (c in 1 until coupes.size) {
                    val a = coupes[c - 1]
                    val b = coupes[c]
                    if (b - a <= 1e-4f) continue
                    val mx = s[i] + dx * (a + b) / 2
                    val my = s[i + 1] + dy * (a + b) / 2
                    if (dedans(s, mx + nx, my + ny) && dedans(s, mx - nx, my - ny)) continue
                    gardes += s[i] + dx * a
                    gardes += s[i + 1] + dy * a
                    gardes += s[i] + dx * b
                    gardes += s[i + 1] + dy * b
                }
            }
            return if (gardes.isEmpty()) s else gardes.toFloatArray()
        }
    }
}
