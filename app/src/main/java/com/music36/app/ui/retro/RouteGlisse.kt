package com.music36.app.ui.retro

import android.graphics.Canvas as ToileAndroid
import android.graphics.Paint
import android.graphics.Path
import android.os.Build
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import com.music36.app.analyse.CarteMorceau
import com.music36.app.jeux.FaitGlisse
import com.music36.app.jeux.FaitGlisse.Genre
import com.music36.app.jeux.NiveauJeu
import com.music36.app.jeux.PartieGlisse
import com.music36.app.jeux.RANGS
import com.music36.app.jeux.VOIES
import kotlin.math.PI
import kotlin.math.floor
import kotlin.math.sin

/** Violet, bleu, vert, jaune, orange, rouge. */
private val TEINTES_BLOCS = listOf(
    Color(0xFF9B6BFF), Color(0xFF3D8BFF), Color(0xFF3ECF6E),
    Color(0xFFF7D038), Color(0xFFFF9233), Color(0xFFFF4B4B)
)
private val GRIS = Color(0xFFB9BECB)
private val BLOC_A_EVITER = Color(0xFFFF5A5F)

/**
 * Des quadrilatères, envoyés d'un seul coup à la carte graphique.
 *
 * ⚠️ Une toile accélérée n'accepte les sommets libres que depuis Android 10 ; avant, chacun devient
 * un petit tracé.
 */
private class Lot {
    private val sommets = FloatArray(MAX * 12)
    private val teintes = IntArray(MAX * 6)
    private var n = 0
    private val pinceau = Paint(Paint.ANTI_ALIAS_FLAG)
    private val trace = Path()

    fun quad(
        ax: Float, ay: Float, bx: Float, by: Float, cx: Float, cy: Float, dx: Float, dy: Float,
        couleur: Int
    ) {
        if (n >= MAX) return
        val s = n * 12
        sommets[s] = ax; sommets[s + 1] = ay; sommets[s + 2] = bx; sommets[s + 3] = by
        sommets[s + 4] = cx; sommets[s + 5] = cy; sommets[s + 6] = ax; sommets[s + 7] = ay
        sommets[s + 8] = cx; sommets[s + 9] = cy; sommets[s + 10] = dx; sommets[s + 11] = dy
        teintes.fill(couleur, n * 6, n * 6 + 6)
        n++
    }

    fun tracer(toile: ToileAndroid) {
        if (n == 0) return
        if (Build.VERSION.SDK_INT >= 29 || !toile.isHardwareAccelerated) {
            toile.drawVertices(
                ToileAndroid.VertexMode.TRIANGLES, n * 12, sommets, 0, null, 0, teintes, 0,
                null, 0, 0, pinceau
            )
        } else for (i in 0 until n) {
            val s = i * 12
            trace.rewind()
            trace.moveTo(sommets[s], sommets[s + 1])
            trace.lineTo(sommets[s + 2], sommets[s + 3])
            trace.lineTo(sommets[s + 4], sommets[s + 5])
            trace.lineTo(sommets[s + 10], sommets[s + 11])
            trace.close()
            pinceau.color = teintes[i * 6]
            toile.drawPath(trace, pinceau)
        }
        n = 0
    }

    private companion object { const val MAX = 700 }
}

/**
 * La route de « Glisse » : une perspective simple, dont le relief et les bas-côtés viennent du
 * morceau. Les poteaux du bord ont la hauteur du son qui arrive.
 */
internal class RouteGlisse(private val carte: CarteMorceau) {
    /** Le dernier événement, en toutes lettres ; `null` quand il est passé. */
    var annonce by mutableStateOf<String?>(null)
        private set
    private var resteAnnonce = 0f
    private val faits = ArrayList<FaitGlisse>()
    private val lot = Lot()

    private class Eclat(val voie: Int, val couleur: Color) { var age = 0f }
    private val eclats = ArrayList<Eclat>()
    private var ciel: Pair<Size, Brush>? = null
    private val phase = (carte.graine and 1023) / 1024f * 2f * PI.toFloat()

    fun avancer(jeu: PartieGlisse, ms: Long, dt: Float) {
        jeu.avancer(ms, faits)
        for (f in faits) {
            val mot = when (f.genre) {
                Genre.PRIS -> null
                Genre.DISPARU -> "+%,d".format(java.util.Locale.FRANCE, f.points)
                Genre.DEBORDE -> "Débordement !"
                Genre.CHOC -> "Choc !"
                Genre.FROLE -> "Frôlé ! +${f.points}"
                Genre.BOUCLIER -> "Bouclier regagné"
                Genre.NET -> (if (jeu.esquive) "Sans un choc" else "Fin nette") +
                    " ! +%,d".format(java.util.Locale.FRANCE, f.points)
            }
            if (mot != null) {
                annonce = mot
                resteAnnonce = 0.9f
            }
            if (f.genre != Genre.PRIS && f.genre != Genre.FROLE) eclats += Eclat(
                f.voie, if (f.genre == Genre.DISPARU) TEINTES_BLOCS[f.couleur]
                else if (f.genre == Genre.CHOC || f.genre == Genre.DEBORDE) BLOC_A_EVITER else Color.White
            )
        }
        faits.clear()
        if (annonce != null) {
            resteAnnonce -= dt
            if (resteAnnonce <= 0f) annonce = null
        }
        for (i in eclats.indices.reversed()) {
            eclats[i].age += dt * 2.2f
            if (eclats[i].age >= 1f) eclats.removeAt(i)
        }
    }

    fun dessiner(d: DrawScope, jeu: PartieGlisse, ms: Long, niveau: NiveauJeu, c: CouleursJeu) =
        with(d) {
            val visible = floatArrayOf(2_600f, 2_200f, 1_850f, 1_600f)[niveau.ordinal]
            val force = carte.force(ms.toInt())
            val t = ms / 1_000f
            val l = size.width
            val h = size.height
            val horizon = h * (0.30f - 0.05f * force + 0.012f * sin(t * 0.7f + phase))
            val sol = h * if (jeu.esquive) 0.84f else 0.64f
            val voie = l * 0.235f
            val courbe = l * (0.34f * sin(t * 0.23f + phase) + 0.18f * sin(t * 0.51f + phase * 2f))

            fun part(z: Float) = 1f / (1f + 5f * z)
            fun y(z: Float) = horizon + (sol - horizon) * part(z)
            fun x(place: Float, z: Float): Float {
                val s = part(z)
                return l / 2f + courbe * z * z * (1f - s) + (place - 1f) * voie * s
            }

            // Le ciel, puis un astre qui bat avec les graves.
            val fond = ciel?.takeIf { it.first == size }?.second ?: Brush.verticalGradient(
                listOf(lerp(Color(0xFF05060C), c.vif, 0.05f), lerp(Color(0xFF0B0E1C), c.vif, 0.30f)),
                endY = h * 0.36f
            ).also { ciel = size to it }
            drawRect(fond)
            val point = (ms / carte.pasOnde).toInt()
            val grave = carte.amplitude(point, 0)
            val astre = Offset(x(1f, 1f) - courbe * 0.25f, horizon)
            val rayon = l * (0.13f + 0.03f * grave)
            drawCircle(c.second.copy(alpha = 0.16f + 0.12f * grave), rayon * 1.5f, astre)
            drawCircle(lerp(c.second, Color.White, 0.25f), rayon, astre)

            // La plaine cache le bas de l'astre.
            drawRect(Color(0xFF070912), Offset(0f, horizon), Size(l, h - horizon))
            // La brume : la route naît de l'horizon au lieu de commencer dans le vide.
            val loin = y(1.25f)
            for (k in 0 until 6) drawRect(
                c.vif.copy(alpha = 0.055f), Offset(0f, horizon),
                Size(l, (loin - horizon) * (1.6f - k * 0.22f))
            )
            val pas = if (carte.enRythme) 60_000f / carte.bpm.coerceIn(50f, 220f) else 500f
            val origine = if (carte.enRythme) {
                carte.temps.getOrElse(carte.rangDuTemps(ms.toInt()).coerceAtLeast(0)) { 0 }.toFloat()
            } else floor(ms / pas) * pas
            val bitume = lerp(Color(0xFF12162A), c.vif, 0.10f).toArgb()
            val bitumeClair = lerp(Color(0xFF1C2240), c.vif, 0.20f).toArgb()
            val ligne = lerp(c.vif, Color.White, 0.25f)

            // La route, une bande par temps : on roule sur la mesure.
            var k = (visible * 1.25f / pas).toInt() + 1
            while (k >= -1) {
                val a = ((origine + k * pas - ms) / visible).coerceIn(-0.14f, 1.25f)
                val b = ((origine + (k + 1) * pas - ms) / visible).coerceIn(-0.14f, 1.25f)
                val rang = floor((origine + k * pas) / pas + 0.5f).toInt()
                if (b > a) {
                    // Trois morceaux par temps : le virage reste rond.
                    for (m in 2 downTo 0) {
                        val z0 = a + (b - a) * m / 3f
                        val z1 = a + (b - a) * (m + 1) / 3f
                        lot.quad(
                            x(-0.5f, z0), y(z0), x(2.5f, z0), y(z0), x(2.5f, z1), y(z1), x(-0.5f, z1), y(z1),
                            if (rang and 1 == 0) bitume else bitumeClair
                        )
                        for (bord in 0..VOIES) {
                            val p = bord - 0.5f
                            val e = if (bord == 0 || bord == VOIES) 0.035f else 0.012f
                            val teinte = ligne.copy(alpha = if (e > 0.02f) 0.95f else 0.35f).toArgb()
                            lot.quad(
                                x(p - e, z0), y(z0), x(p + e, z0), y(z0),
                                x(p + e, z1), y(z1), x(p - e, z1), y(z1), teinte
                            )
                        }
                    }
                }
                k--
            }

            // Les poteaux : la musique qui arrive, visible avant d'être entendue.
            val entre = pas / 2f
            for (j in (visible * 1.2f / entre).toInt() downTo 0) {
                val quand = origine + j * entre
                val z = (quand - ms) / visible
                if (z < -0.08f || z > 1.2f) continue
                val i = (quand / carte.pasOnde).toInt()
                val fort = maxOf(carte.amplitude(i, 0), carte.amplitude(i, 1))
                val s = part(z)
                val haut = l * (0.02f + 0.24f * fort) * s
                val large = l * 0.028f * s
                val teinte = lerp(c.vif, c.second, fort)
                    .copy(alpha = ((1.2f - z) * 1.4f).coerceIn(0f, 0.95f)).toArgb()
                for (cote in 0..1) {
                    val px = x(if (cote == 0) -0.95f else 2.95f, z)
                    lot.quad(px - large, y(z), px + large, y(z), px + large, y(z) - haut, px - large, y(z) - haut, teinte)
                }
            }

            // Les blocs, du plus lointain au plus proche.
            var fin = jeu.prochain
            while (fin < jeu.blocs.size && jeu.blocs[fin].ms - ms < visible) fin++
            var debut = jeu.prochain
            while (debut > 0 && ms - jeu.blocs[debut - 1].ms < visible * 0.10f) debut--
            for (i in fin - 1 downTo debut) {
                val b = jeu.blocs[i]
                val z = (b.ms - ms) / visible
                // Pris ou évité : il a déjà disparu, sauf s'il passe à côté.
                if (i < jeu.prochain && kotlin.math.abs(jeu.x - b.voie) < 0.62f) continue
                val teinte = if (b.couleur < 0) BLOC_A_EVITER else TEINTES_BLOCS[b.couleur]
                val voile = ((1f - z) * 3f).coerceIn(0f, 1f)
                cube(::x, ::y, ::part, b.voie.toFloat(), z, voie * 0.44f, teinte, voile)
            }
            lot.tracer(drawContext.canvas.nativeCanvas)

            vaisseau(jeu, x(jeu.x, 0f), sol, voie, c, ms)
            for (e in eclats) {
                val o = Offset(x(e.voie.toFloat(), 0f), sol + if (jeu.esquive) 0f else h * 0.12f)
                drawCircle(
                    e.couleur.copy(alpha = (1f - e.age) * 0.8f), voie * (0.4f + e.age * 0.9f), o,
                    style = Stroke(10f * (1f - e.age) + 2f)
                )
            }
            if (!jeu.esquive) grille(jeu, ms, sol, voie, c)
            lot.tracer(drawContext.canvas.nativeCanvas)
        }

    private fun cube(
        x: (Float, Float) -> Float, y: (Float) -> Float, part: (Float) -> Float,
        voie: Float, z: Float, taille: Float, teinte: Color, voile: Float
    ) {
        val z1 = z + 0.045f
        val a = x(voie, z)
        val b = x(voie, z1)
        val ta = taille * part(z)
        val tb = taille * part(z1)
        val ha = ta * 0.85f
        val hb = tb * 0.85f
        val face = teinte.copy(alpha = voile).toArgb()
        val dessus = lerp(teinte, Color.White, 0.45f).copy(alpha = voile).toArgb()
        val flanc = lerp(teinte, Color.Black, 0.45f).copy(alpha = voile).toArgb()
        val ya = y(z)
        val yb = y(z1)
        // Le flanc visible dépend du côté de la route où se tient le bloc.
        if (b - tb > a - ta) lot.quad(a - ta, ya, b - tb, yb, b - tb, yb - hb, a - ta, ya - ha, flanc)
        if (b + tb < a + ta) lot.quad(a + ta, ya, b + tb, yb, b + tb, yb - hb, a + ta, ya - ha, flanc)
        lot.quad(a - ta, ya - ha, a + ta, ya - ha, b + tb, yb - hb, b - tb, yb - hb, dessus)
        lot.quad(a - ta, ya, a + ta, ya, a + ta, ya - ha, a - ta, ya - ha, face)
    }

    private fun DrawScope.vaisseau(
        jeu: PartieGlisse, x: Float, sol: Float, voie: Float, c: CouleursJeu, ms: Long
    ) {
        val u = voie * 0.36f
        val p = jeu.penche * u * 0.5f
        val gele = ms < jeu.geleJusqua
        val corps = if (gele) lerp(c.encre, BLOC_A_EVITER, 0.5f + 0.5f * sin(ms / 60f)) else c.encre
        val y = sol - u * 0.35f
        drawOval(Color.Black.copy(alpha = 0.45f), Offset(x - u, sol - u * 0.05f), Size(u * 2, u * 0.4f))
        drawCircle(c.second.copy(alpha = 0.75f), u * 0.26f, Offset(x - u * 0.38f, y + u * 0.18f))
        drawCircle(c.second.copy(alpha = 0.75f), u * 0.26f, Offset(x + u * 0.38f, y + u * 0.18f))
        val nez = x + p * 1.6f
        val hautNez = y - u * 1.25f
        val milieu = y - u * 0.42f
        val aile = lerp(corps, Color.Black, 0.35f).toArgb()
        lot.quad(nez, hautNez, x - u - p * 0.2f, y + p * 0.8f, x - u * 0.3f, y + u * 0.12f, x, milieu, aile)
        lot.quad(nez, hautNez, x + u - p * 0.2f, y - p * 0.8f, x + u * 0.3f, y + u * 0.12f, x, milieu,
            lerp(corps, Color.Black, 0.15f).toArgb())
        lot.quad(nez, hautNez, x - u * 0.3f, y + u * 0.12f, x, milieu, x + u * 0.3f, y + u * 0.12f, corps.toArgb())
        lot.tracer(drawContext.canvas.nativeCanvas)
    }

    /** Les trois colonnes, sous le véhicule : pleines, elles le touchent. */
    private fun DrawScope.grille(jeu: PartieGlisse, ms: Long, sol: Float, voie: Float, c: CouleursJeu) {
        val haut = sol + size.height * 0.035f
        val case = (size.height * 0.985f - haut) / RANGS
        val l = voie * 0.88f
        val vide = c.encre.copy(alpha = 0.10f).toArgb()
        for (v in 0 until VOIES) {
            val x = size.width / 2f + (v - 1) * voie
            for (r in 0 until RANGS) {
                val y = size.height * 0.985f - (r + 1) * case
                val pris = jeu.grille[v].getOrNull(r)
                val teinte = when {
                    pris == null -> vide
                    pris.fin >= 0 -> lerp(teinteDe(pris.couleur), Color.White, 0.35f + 0.35f * sin(ms / 45f)).toArgb()
                    else -> teinteDe(pris.couleur).toArgb()
                }
                rect(x - l / 2, y + case * 0.07f, x + l / 2, y + case * 0.93f, teinte)
                if (pris != null) rect(
                    x - l / 2, y + case * 0.07f, x + l / 2, y + case * 0.24f,
                    Color.White.copy(alpha = 0.28f).toArgb()
                )
            }
        }
    }

    private fun teinteDe(couleur: Int) = TEINTES_BLOCS.getOrElse(couleur) { GRIS }

    private fun rect(a: Float, b: Float, c: Float, d: Float, teinte: Int) =
        lot.quad(a, b, c, b, c, d, a, d, teinte)
}
