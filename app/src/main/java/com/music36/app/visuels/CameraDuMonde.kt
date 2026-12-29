package com.music36.app.visuels

import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.sin
import kotlin.math.sqrt
import kotlin.math.tan

/** Un cadrage : l'œil, le point visé, l'ouverture verticale et l'inclinaison, en radians. */
class Cadrage {
    val oeil = FloatArray(3)
    val vise = FloatArray(3)
    var ouverture = 1f
    var penche = 0f

    fun copier(c: Cadrage): Cadrage {
        c.oeil.copyInto(oeil)
        c.vise.copyInto(vise)
        ouverture = c.ouverture
        penche = c.penche
        return this
    }

    internal fun poser(ex: Float, ey: Float, ez: Float, ax: Float, ay: Float, az: Float, degres: Float) {
        oeil[0] = ex; oeil[1] = ey; oeil[2] = ez
        vise[0] = ax; vise[1] = ay; vise[2] = az
        ouverture = degres * PI.toFloat() / 180f
    }

    /** Glisse de [a] vers ce cadrage. */
    internal fun meler(a: Cadrage, t: Float) {
        for (i in 0 until 3) {
            oeil[i] = a.oeil[i] + (oeil[i] - a.oeil[i]) * t
            vise[i] = a.vise[i] + (vise[i] - a.vise[i]) * t
        }
        ouverture = a.ouverture + (ouverture - a.ouverture) * t
        penche = a.penche + (penche - a.penche) * t
    }

    val distance: Float get() {
        val x = vise[0] - oeil[0]
        val y = vise[1] - oeil[1]
        val z = vise[2] - oeil[2]
        return sqrt(x * x + y * y + z * z)
    }

    /**
     * Pose devant, droite et haut de l'image (les deux derniers à la taille de ce qu'elle couvre à un
     * mètre) et la matrice de vue, profondeur de 0 à 1.
     */
    fun ranger(u: FloatArray, format: Float, matrice: Int, axes: Boolean) {
        val d = distance.coerceAtLeast(1e-6f)
        val fx = (vise[0] - oeil[0]) / d
        val fy = (vise[1] - oeil[1]) / d
        val fz = (vise[2] - oeil[2]) / d
        // À plat : perpendiculaire à la verticale.
        var rx = -fz
        var rz = fx
        val l = sqrt(rx * rx + rz * rz)
        if (l < 1e-6f) { rx = 1f; rz = 0f } else { rx /= l; rz /= l }
        val hx = -rz * fy
        val hy = rz * fx - rx * fz
        val hz = rx * fy
        val s = sin(penche)
        val c = cos(penche)
        val t = tan(ouverture * 0.5f)
        // Droite et haut une fois l'image penchée.
        val dx = rx * c + hx * s; val dy = hy * s; val dz = rz * c + hz * s
        val vx = hx * c - rx * s; val vy = hy * c; val vz = hz * c - rz * s
        if (axes) {
            u[Bloc36.COTE] = dx * t * format
            u[Bloc36.COTE + 1] = dy * t * format
            u[Bloc36.COTE + 2] = dz * t * format
            u[Bloc36.HAUT] = vx * t; u[Bloc36.HAUT + 1] = vy * t; u[Bloc36.HAUT + 2] = vz * t
            u[Bloc36.HAUT + 3] = 0f
            u[Bloc36.DEVANT] = fx; u[Bloc36.DEVANT + 1] = fy; u[Bloc36.DEVANT + 2] = fz
            u[Bloc36.DEVANT + 3] = 0f
        }
        val sx = 1f / (t * format)
        val sy = 1f / t
        val zz = LOINTAIN / (PROCHE - LOINTAIN)
        val zw = PROCHE * LOINTAIN / (PROCHE - LOINTAIN)
        val ex = -(dx * oeil[0] + dy * oeil[1] + dz * oeil[2])
        val ey = -(vx * oeil[0] + vy * oeil[1] + vz * oeil[2])
        // Distance vers l'arrière : l'axe de profondeur pointe vers l'œil.
        val ez = fx * oeil[0] + fy * oeil[1] + fz * oeil[2]
        val m = matrice
        u[m] = dx * sx; u[m + 1] = vx * sy; u[m + 2] = -fx * zz; u[m + 3] = fx
        u[m + 4] = dy * sx; u[m + 5] = vy * sy; u[m + 6] = -fy * zz; u[m + 7] = fy
        u[m + 8] = dz * sx; u[m + 9] = vz * sy; u[m + 10] = -fz * zz; u[m + 11] = fz
        u[m + 12] = ex * sx; u[m + 13] = ey * sy; u[m + 14] = ez * zz + zw; u[m + 15] = -ez
    }

    companion object {
        const val PROCHE = 0.1f
        const val LOINTAIN = 400f
    }
}

/**
 * La caméra des mondes 3D : jamais immobile, calée sur les mesures, elle change de cadrage toutes les
 * huit mesures ou avec le passage du morceau.
 */
class CameraDuMonde {
    private var ici = 0
    private var avant = 0
    private var depuis = 0f
    private var place = -1L
    private var elan = 0f
    private var vitesse = 0f
    private val neuf = Cadrage()
    private val vieux = Cadrage()

    /** Élan donné par les attaques, pour les shaders. */
    val pousse: Float get() = elan.coerceIn(0f, 0.3f) / 0.15f

    fun suivre(monde: Visuel, u: FloatArray): Cadrage {
        val temps = u[Bloc36.TEMPS]
        val dt = u[Bloc36.ALLER + 1]
        val variante = u[Bloc36.LOOK].toInt()
        val lieu = floor(u[Bloc36.MARCHE + 1] / 8f).toLong() * 1_000 + u[Bloc36.MARCHE + 2].toLong()
        val connu = u[Bloc36.MARCHE + 3] > 0.5f
        val tourne = if (place >= 0 && connu) lieu != place && depuis > PLUS_COURT else depuis > PLUS_LONG
        if (tourne) {
            avant = ici
            ici = (ici + 1) % 3
            depuis = 0f
        }
        if (tourne || place < 0) place = lieu
        depuis += dt
        // Ressort amorti : l'attaque pousse, le retour est doux.
        val pas = dt.coerceAtMost(0.05f)
        val choc = u[Bloc36.ATTAQUE]
        vitesse += (choc * choc * 9f - elan * 60f - vitesse * 11f) * pas
        elan = (elan + vitesse * pas).coerceIn(-0.2f, 0.3f)
        var t = (depuis / GLISSE).coerceIn(0f, 1f)
        t = t * t * (3f - 2f * t)
        cadrer(neuf, monde, variante, ici, temps)
        if (t < 1f) {
            cadrer(vieux, monde, variante, avant, temps)
            neuf.meler(vieux, t)
        }
        neuf.ouverture *= 1f + 0.035f * u[3]
        if (monde != Visuel.MONDE) {
            for (i in 0 until 3) neuf.oeil[i] += (neuf.vise[i] - neuf.oeil[i]) * elan * 0.35f
        } else {
            neuf.oeil[1] += elan * 0.8f
        }
        // Un écran en hauteur couperait les côtés : le petit côté garde son champ.
        val format = u[0] / u[1].coerceAtLeast(1f)
        if (format < 1f) {
            val k = (1f / format).coerceAtMost(ELARGI)
            neuf.ouverture = 2f * kotlin.math.atan(tan(neuf.ouverture * 0.5f) * k)
        }
        return neuf
    }

    /** Mouvement doux et sans répétition visible. */
    private fun derive(t: Float, k: Float) =
        (sin(t * 0.31f + k) + sin(t * 0.173f + k * 2.3f) * 0.6f + sin(t * 0.097f + k * 4.1f) * 0.4f) * 0.5f

    private fun Cadrage.autour(
        a: Float, r: Float, y: Float, ax: Float, ay: Float, az: Float, degres: Float
    ) = poser(sin(a) * r, y, cos(a) * r, ax, ay, az, degres)

    /** Le cadrage [n] d'un monde ; [t] avance avec la musique. */
    private fun cadrer(c: Cadrage, monde: Visuel, v: Int, n: Int, t: Float) {
        fun un(x: Float, y: Float, z: Float) = if (n == 0) x else if (n == 1) y else z
        when (monde) {
            Visuel.MONDE -> if (v == 2) when (n) {
                0 -> c.poser(derive(t, 0f) * 0.9f, 4.2f, 0f, derive(t, 1f) * 5f, 3.4f, -30f, 66f)
                1 -> c.poser(derive(t, 2f) * 0.8f, 1.3f, 0f, derive(t, 3f) * 3f, 4.6f, -24f, 78f)
                else -> c.poser(derive(t, 4f) * 6f, 19f, 0f, derive(t, 5f) * 8f, 0f, -34f, 58f)
            } else when (n) {
                0 -> {
                    val y = if (v == 1) 4f else 6f
                    c.poser(derive(t, 0f) * 1.6f, y + derive(t, 6f) * 0.6f, 0f,
                        derive(t, 1f) * 9f, y - 1.2f, -34f, 58f)
                }
                1 -> {
                    val y = if (v == 1) 2.3f else 3.4f
                    c.poser(derive(t, 2f) * 1.2f, y, 0f, derive(t, 3f) * 7f, y + 1.6f, -26f, 74f)
                }
                else -> c.poser(derive(t, 4f) * 5f, 15.5f, 0f, derive(t, 5f) * 12f, 1.5f, -44f, 52f)
            }
            Visuel.NUEE -> when (v) {
                0 -> c.autour(t * 0.05f + n * 1.9f, 9f, 1.5f + n * 0.8f, 0f, 2.7f - n * 0.2f, 0f, 62f)
                1 -> c.autour(derive(t, 1f) * 0.8f + n * 0.5f, un(15f, 11.5f, 18f), un(0.2f, -2f, 4f),
                    0f, 0.7f, 0f, 58f)
                2 -> {
                    // Au milieu des étoiles, ou devant elles.
                    val a = t * 0.07f
                    val b = a * 1.6f + 1f
                    val loin = if (n == 1) 0f else 9f
                    c.autour(a, un(1.2f, 17f, 3.5f), un(0.3f, 4.5f, -2f), sin(b) * loin,
                        if (n == 1) 0f else derive(t, 2f) * 1.8f, cos(b) * loin, un(68f, 50f, 74f))
                }
                else -> c.autour(t * 0.10f, un(10.5f, 6.5f, 9f), un(3.6f, 1.2f, 9.5f), 0f, 0f, 0f,
                    un(50f, 66f, 54f))
            }
            Visuel.OBJET -> if (v == 1) {
                c.autour(t * 0.10f, un(3.7f, 2.7f, 3.1f), un(2f, 1f, 3.3f), 0f, 0.05f, 0f, 44f)
            } else {
                c.autour(t * 0.14f, un(4.4f, 3.3f, 4.9f), un(0.7f, -0.5f, 2.2f), 0f, -0.12f, 0f, 44f)
            }
            else -> when (v) {
                1 -> {
                    val x = un(derive(t, 0f) * 9f, 19f, -15f)
                    c.poser(x, un(9f, 7f, 13f), un(25f, 17f, 13f), x * 0.15f, 0.5f, -4f, 52f)
                }
                2 -> {
                    // Au centre de l'arène, ou au-dessus d'elle.
                    val a = t * 0.08f
                    if (n == 2) c.autour(a, 25f, 24f, 0f, 2f, 0f, 58f) else {
                        val y = un(4.5f, 1.6f, 0f)
                        val b = a + 3.3f
                        c.autour(a, 7.5f, y, sin(b) * 14f, y + un(0.6f, 3.4f, 0f), cos(b) * 14f, un(70f, 82f, 0f))
                    }
                }
                else -> c.autour(t * 0.10f, un(25f, 17f, 14f), un(11f, 5f, 22f), 0f, 0.8f, 0f, 50f)
            }
        }
        c.penche = derive(t, 7f) * 0.022f
    }

    private companion object {
        /** Une mesure pour passer d'un cadrage au suivant ; en secondes, à défaut de tempo. */
        const val GLISSE = 2.6f
        /** Durée d'un cadrage quand les mesures sont inconnues. */
        const val PLUS_LONG = 20f
        const val PLUS_COURT = 6f
        /** Jusqu'où le champ s'ouvre en hauteur sur un écran étroit. */
        const val ELARGI = 1.45f
    }
}
