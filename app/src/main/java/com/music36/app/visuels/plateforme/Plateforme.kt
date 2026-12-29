package com.music36.app.visuels.plateforme

import com.music36.app.analyse.Humeur
import com.music36.app.visuels.Ciel
import com.music36.app.visuels.Climat
import com.music36.app.visuels.Instant
import com.music36.app.visuels.Lieu
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.roundToInt
import kotlin.math.sin

/** Sol le plus bas, en gros pixels depuis le bas de l'image. */
internal const val SOL = 38

/** Place du héros, en part de la largeur. */
internal const val PLACE = 0.34f

/** Largeur du fondu entre deux paysages, en pixels. */
internal const val FONDU = 150

/**
 * « Plateforme » : un petit héros en gros pixels court, saute et ramasse des notes au rythme du morceau,
 * dans un monde sans fin où l'heure, le temps et les lieux changent en avançant. Tout est calculé dans
 * une image minuscule, à agrandir sans lissage. Portée de 36MusicPC.
 */
class Plateforme {
    /** Une couleur 0xAARRGGBB par gros pixel, rangée du haut en premier. Le même tableau à chaque image. */
    var points = IntArray(0)
        private set
    var largeur = 0
        private set
    var hauteur = 0
        private set

    private var toile = Toile(1, 1)
    private val terrain = Terrain()
    private val vue = Vue()
    private val scene = Scene(terrain, vue)
    private val climat = Climat()
    private val ciel = Ciel()
    private val niveau = Niveau()
    private val voyage = Voyage()
    private var fixe: Decor? = null
    private val choix = ChoixDecor { fixe ?: voyage.dans(it) }

    /**
     * Avance de `e.dt` et redessine, pour une place de ce format (largeur / hauteur). [auFond] : elle pose
     * son propre ciel ; sinon le fond reste transparent.
     */
    fun avancer(e: Instant, format: Float, auFond: Boolean) {
        mesurer(format)
        niveau.graine = e.carte?.graine ?: (e.graine * 1e6f).toLong()
        niveau.carte = e.carte?.takeIf { it.enRythme }
        // Sans titre (radio), le héros court au fil du temps.
        val secondes = if (e.duree > 0) e.position else e.temps
        fixe = Decor.entries.getOrNull(e.variante - 1)
        ciel.copier(climat.avancer(e))
        // « Forêt la nuit » : la lune y passe, sans que le jour se lève.
        if (fixe == Decor.FORET) ciel.heure = (1 - 0.10f * cos(ciel.heure * TOUR)) % 1f
        voyage.suivre(ciel)
        val heros = placeDuHeros(largeur)
        val large = foulee(niveau.carte?.bpm ?: 120f)
        terrain.avancer(niveau, secondes, e.temps, large, heros, largeur - heros, choix)
        vue.regler(terrain.chemin, e.son.bandes, (e.temps % 3600.0).toFloat(), ciel)
        scene.grave = e.son.grave * e.intensite
        scene.pouls = e.son.temps * e.intensite
        scene.vive = c(e.couleurs[0])
        scene.auFond = auFond
        scene.dessiner(toile)
    }

    /** 216 gros pixels de haut ; une image étroite en garde 150 de large, et monte plus haut. */
    private fun mesurer(format: Float) {
        val f = if (format > 0) format.coerceIn(0.25f, 4f) else 1f
        val l = max(ETROITE, (Toile.HAUTEUR * f).roundToInt())
        val h = max(Toile.HAUTEUR, (l / f).roundToInt())
        if (l == largeur && h == hauteur) return
        toile = Toile(l, h)
        points = toile.px
        largeur = l
        hauteur = h
    }

    companion object {
        private const val ETROITE = 150
    }
}

/** Pixels par temps : la course garde une allure naturelle à tous les tempos. */
internal fun foulee(bpm: Float): Int = if (bpm < 85f) 96 else if (bpm < 145f) 64 else 48

internal fun placeDuHeros(l: Int): Int = (l * PLACE).toInt()

/** Décors du pays où l'on est et du suivant. Un pays garde le sien jusqu'à ce qu'on l'ait quitté. */
internal class Voyage {
    private var tour = 0
    private var lieu: Lieu? = null
    private var frontiere = 0f
    var ici = Decor.PRAIRIE
        private set
    var ensuite = Decor.PRAIRIE
        private set

    fun suivre(c: Ciel) {
        frontiere = c.frontiere
        if (lieu == c.vers) return
        if (lieu == null) {
            ensuite = Decor.de(c.vers, tour)
            ici = ensuite
        } else {
            tour++
            ici = ensuite
            ensuite = Decor.de(c.vers, tour / 2)
        }
        lieu = c.vers
    }

    /** Une case à venir est du pays où l'on sera en y arrivant. */
    fun dans(attente: Float): Decor = if (attente > frontiere) ensuite else ici
}

/** Le monde vu à un instant. */
internal class Scene(private val terrain: Terrain, private val vue: Vue) {
    var grave = 0f
    var pouls = 0f
    var vive = BLANC
    var auFond = true

    /** Second paysage, le temps de passer de l'un à l'autre. */
    private var autre: Toile? = null
    private var seuils = IntArray(0)
    /** Décors visibles, de gauche à droite, et la place où chacun commence. */
    val decors = Array(64) { Decor.PRAIRIE }
    val debuts = IntArray(64)
    var nombre = 0
        private set

    /** Part d'un paysage à une colonne, s'il commence en [debut]. */
    private fun part(x: Int, debut: Int) = ((x - debut) / FONDU.toFloat() + 0.5f).coerceIn(0f, 1f)

    fun reperer(gauche: Long, l: Int) {
        nombre = 0
        val cases = terrain.cases
        for (i in cases.indices) {
            val k = cases[i]
            if (i > 0 && cases[i - 1].decor == k.decor) continue
            val debut = (k.gauche - gauche).toInt()
            if (debut >= l + FONDU / 2 || nombre == debuts.size) break
            // Le dernier qui couvre déjà tout le bord gauche cache les précédents.
            if (part(0, debut) >= 1f) nombre = 0
            decors[nombre] = k.decor
            debuts[nombre++] = debut
        }
    }

    /** Décor qui domine à une colonne. */
    fun decorA(x: Int): Decor {
        for (i in nombre - 1 downTo 1) if (part(x, debuts[i]) > 0.5f) return decors[i]
        return if (nombre > 0) decors[0] else Decor.SOUTERRAIN
    }

    fun dessiner(t: Toile) {
        val gauche = Math.round(terrain.chemin) - placeDuHeros(t.l)
        reperer(gauche, t.l)
        t.sansTeinte()
        if (auFond) {
            paysage(t, if (nombre > 0) decors[0] else terrain.ici.decor, vue, SOL)
            for (i in 1 until nombre) fondre(t, decors[i], debuts[i])
        } else {
            t.px.fill(0)
        }
        val cases = terrain.cases
        for (i in cases.indices) {
            val k = cases[i]
            if (!visible(k, gauche, t.l)) continue
            k.decor.teinter(t, vue)
            objets(t, terrain.premier + i, k, (k.gauche - gauche).toInt())
        }
        for (i in cases.indices) {
            val k = cases[i]
            if (!visible(k, gauche, t.l)) continue
            k.decor.teinter(t, vue)
            sol(t, k, gauche)
        }
        t.sansTeinte()
        for (i in cases.indices) {
            val k = cases[i]
            if (visible(k, gauche, t.l)) choses(t, terrain.premier + i, k, (k.gauche - gauche).toInt())
        }
        heros(t)
        if (auFond) flottants(t, vue, this)
    }

    private fun visible(k: Case, gauche: Long, l: Int) =
        k.gauche + k.large + 60 > gauche && k.gauche - 60 < gauche + l

    /** Un nouveau paysage arrive par la droite, au pas du sol, dans un fondu tramé. */
    private fun fondre(t: Toile, d: Decor, debut: Int) {
        val neuf = autre?.takeIf { it.l == t.l && it.h == t.h } ?: Toile(t.l, t.h).also { autre = it }
        paysage(neuf, d, vue, SOL)
        if (seuils.size != t.l) seuils = IntArray(t.l)
        val de = (debut - FONDU / 2).coerceIn(0, t.l)
        for (x in de until t.l) seuils[x] = (part(x, debut) * 17).toInt()
        for (y in 0 until t.h) {
            val rang = y * t.l
            for (x in de until t.l) {
                if (TRAME[(y and 3) * 4 + (x and 3)] < seuils[x]) t.px[rang + x] = neuf.px[rang + x]
            }
        }
    }

    private fun sol(t: Toile, k: Case, gauche: Long) {
        val d = k.decor
        val terre = t.eclairee(d.terre)
        val motif = t.eclairee(d.motif)
        for (x in 0 until k.large) {
            val la = k.gauche + x
            val sx = (la - gauche).toInt()
            if (sx < 0 || sx >= t.l) continue
            val haut = hauteur(la)
            if (haut < 0) continue
            val y = t.h - haut
            // Terre : dalles en quinconce, un caillou de temps en temps.
            val u = (la and 15).toInt()
            for (sy in max(0, y) until t.h) {
                val v = (sy - y) and 15
                val w = (u + (sy - y) / 16 % 2 * 8) and 15
                t.px[sy * t.l + sx] = if (v == 15 || w == 0 || (w == 5 && v == 6)) motif else terre
            }
            // Bordure festonnée.
            val bord = 6 + FESTON[(la and 7).toInt()]
            t.rect(sx, y, 1, bord, d.fonce)
            t.rect(sx, y + 1, 1, 3, d.clair)
            t.rect(sx, y + bord, 1, 1, d.ourlet)
            t.point(sx, y, ENCRE)
            // Bords des marches et des trous.
            for (cote in -1..1 step 2) {
                val voisin = hauteur(la + cote)
                if (voisin < haut) t.rect(sx, y, 1, haut - max(voisin, 0), ENCRE)
            }
        }
    }

    /** Hauteur du sol depuis le bas de l'image ; négative au-dessus d'un trou. */
    private fun hauteur(x: Long): Int = terrain.sol(x).let { if (it == VIDE) -99 else it + SOL }

    private fun objets(t: Toile, i: Long, k: Case, a: Int) {
        val balance = sin(terrain.temps * PI).toFloat()
        for (n in 0..1) {
            if (k.chance(n, 41) > 0.42f) continue
            val x = ((k.chance(n, 42) * 0.24f + 0.08f + n * 0.52f) * k.large).toInt()
            val haut = k.sol(x)
            if (haut != VIDE) objet(t, k.decor, i * 2 + n, a + x, t.h - SOL - haut, balance, vue.nuit)
        }
    }

    /** Notes, obstacles et créatures d'une case. */
    private fun choses(t: Toile, i: Long, k: Case, a: Int) {
        val e = k.etape
        val base = t.h - SOL - e.debut
        val milieu = a + k.large / 2
        // Temps depuis que le héros est passé au milieu de la case.
        val depuis = (terrain.temps - i - 0.5).toFloat()
        val pas = (vue.temps * 5).toInt() % 2
        when (e.sorte) {
            Sorte.COURSE, Sorte.TROU -> {}
            Sorte.NOTES -> for (n in 0 until 4) {
                val part = (n + 0.5f) / 4
                note(t, a + (part * k.large).toInt(), base - 21, (terrain.temps - i).toFloat() - part)
            }
            Sorte.METRONOME -> {
                // Il vient à la rencontre du héros, qui saute par-dessus.
                val x = milieu - (depuis * 14).toInt()
                t.poser(METRONOME[pas], x - 8, base - 16, vive)
                aiguille(t, x, base - 6)
                note(t, milieu, base - 52, depuis)
            }
            Sorte.CROCHE -> {
                val x = milieu - (depuis * 22).toInt()
                val y = base - 20 + (sin(vue.temps * 5) * 3).toInt()
                t.poser(CROCHE[(vue.temps * 8).toInt() % 2], x - 8, y, vive)
                note(t, milieu, base - 58, depuis)
            }
            Sorte.TUYAU -> {
                val haut = 22 + (pouls * 4).toInt()
                tuyau(t, milieu - 13, base - haut, haut, k.decor.tuyau)
                for (n in -1..1) {
                    note(t, milieu + n * 13, base - 68 + n * n * 6, depuis - n * 13f / k.large)
                }
            }
            Sorte.ENCEINTE -> cognee(t, milieu, base, depuis)
            Sorte.REBOND -> {
                // Il attend au temps suivant ; le héros lui retombe dessus et rebondit.
                val x = a + k.large
                val bas = t.h - SOL - e.fin
                val apres = depuis - 0.5f
                if (apres < 0) {
                    t.poser(METRONOME[pas], x - 8, bas - 16, vive, retourne = true)
                    aiguille(t, x, bas - 6)
                } else if (apres < 1.2f) {
                    t.poser(METRONOME[0], x - 8, bas - 16, vive, large = 1.25f, haut = 0.35f)
                    eclats(t, x, bas - 8, apres, c(0xfff08a))
                }
            }
        }
        if (k.arche) arche(t, a, base - 74, k.decor.tuyau)
    }

    /** Enceinte cognée : elle sursaute, rend une note et s'éteint. */
    private fun cognee(t: Toile, x: Int, base: Int, depuis: Float) {
        val monte = if (depuis > 0 && depuis < 0.25f) (sin(depuis * 4 * TOUR / 2) * 6).toInt() else 0
        val gonfle = if (depuis < 0) (grave * 2).toInt() else 0
        enceinte(t, x - 8 - gonfle, base - 78 - monte - gonfle, 16 + gonfle * 2, depuis < 0)
        if (depuis > 0 && depuis < 0.8f) {
            val reste = 1 - depuis / 0.8f
            val large = abs(cos(depuis * 16)).coerceAtLeast(0.2f)
            t.poser(NOTE, x - 5, base - 90 - (30 * (1 - reste * reste)).toInt(), vive, large)
        }
    }

    /** Une arche marque le début de chaque section. */
    private fun arche(t: Toile, a: Int, haut: Int, couleur: Int) {
        for (x in a - 25..a + 21 step 46) {
            t.cadre(x, haut, 5, 74, c(0xf4f0ff))
            t.disque(x + 2, haut - 3, 4, ENCRE)
            t.disque(x + 2, haut - 3, 3, c(0xffcf3f))
        }
        for (x in 0 until 42) {
            val vague = (sin(x * 0.35f + vue.temps * 6) * 1.6f).toInt()
            t.rect(a - 20 + x, haut + 6 + vague, 1, 12, if (x / 6 % 2 == 0) couleur else BLANC)
        }
    }

    /** Un aller-retour en deux temps. */
    private fun balancier(retard: Float) = cos((terrain.temps % 2.0).toFloat() * TOUR / 2 + retard)

    private fun aiguille(t: Toile, x: Int, y: Int) {
        val penche = balancier(0f) * 6
        for (j in 0 until 14) t.point(x + (penche * j / 14).toInt(), y - j, ENCRE)
        t.disque(x + (penche * 0.75f).toInt(), y - 11, 1, c(0xe04858))
    }

    /** Note à ramasser ; [depuis] : temps depuis que le héros l'a prise. */
    private fun note(t: Toile, x: Int, y: Int, depuis: Float) {
        if (depuis < 0) {
            t.poser(NOTE, x - 5, y - 5, vive, large = abs(balancier(x * 0.02f)).coerceAtLeast(0.25f))
        } else if (depuis < 0.5f) {
            eclats(t, x, y, depuis * 1.6f, c(0xffe070))
        }
    }

    private fun heros(t: Toile) {
        val vole = terrain.enLAir
        val x = placeDuHeros(t.l)
        val sol = t.h - SOL - 21
        val y = sol - terrain.pieds().roundToInt()
        val pas = (terrain.temps * 6).mod(4.0).toInt()
        val dessin = HEROS[if (vole) 3 else if (pas == 3) 1 else pas]
        // Un refrain le rend invincible : couleurs qui défilent et traînée.
        val etoile = terrain.ici.humeur == Humeur.PLEIN
        if (etoile) {
            for (n in 3 downTo 1) {
                if ((vue.temps * 30).toInt() % 2 != n % 2) continue
                val couleur = melanger(arcEnCiel(n * 0.2f), BLANC, 0.25f)
                val recul = (n * 0.14 * terrain.ici.large).toInt()
                val haut = terrain.pieds(n * 0.14).roundToInt()
                t.poser(dessin, x - recul, sol - haut, vive, uni = couleur, cerne = n % 2 != 0)
            }
        }
        // Écharpe au vent.
        for (j in 0 until 9) {
            val vague = (sin(vue.temps * 13 - j * 0.7f) * (j * 0.28f)).toInt()
            val leve = if (vole) j / 4 else 0
            t.rect(x + 2 - j, y + 10 + vague - leve, 1, 3, if (j % 3 == 2) BLANC else c(0xff5d5d))
        }
        t.poser(dessin, x, y, if (etoile) arcEnCiel(0f) else vive)
        // Poussière à l'atterrissage.
        val phase = terrain.phase.toFloat()
        if (!vole && phase < 0.3f && terrain.precedente.etape.saute) {
            val loin = (phase * 40).toInt()
            for (cote in -1..1 step 2) {
                t.disque(
                    x + 7 + cote * (6 + loin), y + 20 - loin / 4, 2 - (phase * 6).toInt(), c(0xf4ecd8)
                )
            }
        }
    }

    private fun arcEnCiel(k: Float): Int {
        val h = (vue.temps * 1.8f + k) % 1f
        return OPAQUE or (onde(h) shl 16) or (onde(h + 0.67f) shl 8) or onde(h + 0.33f)
    }

    private fun onde(p: Float) = (cos(p * TOUR) * 90 + 165).toInt()

    private companion object {
        val TRAME = intArrayOf(0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5)
        val FESTON = intArrayOf(0, 1, 2, 2, 3, 2, 2, 1)
    }
}
