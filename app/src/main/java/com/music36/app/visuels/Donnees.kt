package com.music36.app.visuels

import com.music36.app.analyse.CarteMorceau
import com.music36.app.analyse.Moment

/** Ce qu'une animation sait du morceau et du temps qui passe, pour une image. */
class Instant {
    var son = Son()
    var dt = 0f
    /** Secondes d'animation : elles s'arrêtent avec la musique et s'accélèrent sur un drop. */
    var temps = 0.0
    /** Chemin parcouru dans un monde 3D : plus long sur une musique vive. */
    var chemin = 0.0
    var enLecture = false
    /** Secondes depuis le début du morceau. */
    var position = 0.0
    var duree = 0.0
    /** Style du morceau, en minuscules. */
    var genre = ""
    var titre = ""
    var artiste = ""
    /** 0 si on ne la connaît pas. */
    var annee = 0
    var carte: CarteMorceau? = null
    var moment = Moment()
    var variante = 0
    var intensite = 1f
    /** Couleurs vive, seconde et fond, en 0xRRGGBB. */
    val couleurs = IntArray(3)
    var part = 1f
    var effets = true

    /** Tirage fixe pour un morceau, de 0 à 1 : tiré du son si la carte est prête, sinon du titre. */
    val graine: Float get() {
        val s = carte?.graine ?: titre.fold(7L) { h, c -> h * 131 + c.code }
        return ((s * MELANGEUR) ushr 44).toFloat() / (1 shl 20)
    }

    private companion object { const val MELANGEUR = -0x61c8864680b583ebL }
}

/**
 * Le bloc de données que lisent tous les shaders : 536 nombres, dans l'ordre exact de `Uniforms`
 * dans `common.wgsl` de 36MusicPC. ⚠️ Toute différence ici donnerait une image fausse, sans erreur.
 */
object Bloc36 {
    const val NOMBRES = 536
    const val OCTETS = NOMBRES * 4

    const val TAILLE = 0
    const val TEMPS = 2
    const val VIVE = 8
    const val SECONDE = 12
    const val FOND = 16
    const val LOOK = 20
    const val PHOTO = 24
    const val DERIVE = 28
    const val SUJET = 32
    const val BANDES = 36
    const val ONDE = 100
    const val COUCHE = 356
    const val FORME = 360
    const val NIVEAU1 = 364
    const val NIVEAU2 = 368
    const val ATTAQUE = 376
    const val NOTES = 380
    const val LIEU = 392
    const val MORCEAU = 396
    const val MARCHE = 400
    const val CRETES = 404
    const val ALLER = 468
    const val SOL = 472
    const val OEIL = 476
    const val COTE = 480
    const val HAUT = 484
    const val DEVANT = 488
    const val VUE = 492
    const val AVANT = 508
    const val CIEL = 524

    fun couleur(u: FloatArray, ou: Int, c: Int) {
        u[ou] = (c ushr 16 and 0xFF) / 255f
        u[ou + 1] = (c ushr 8 and 0xFF) / 255f
        u[ou + 2] = (c and 0xFF) / 255f
        u[ou + 3] = 1f
    }

    private val cielOrdinaire = Ciel()

    /** Remplit [u] avec tout ce qui vient du son et du morceau. */
    fun remplir(u: FloatArray, e: Instant) {
        u.fill(0f)
        val s = e.son
        val m = e.moment
        u[0] = 1f; u[1] = 1f
        // Repli toutes les heures : un nombre à virgule perdrait sinon sa précision.
        u[2] = (e.temps % 3_600.0).toFloat()
        u[3] = s.temps; u[4] = s.energie; u[5] = s.grave; u[6] = s.volume; u[7] = s.volume
        couleur(u, VIVE, e.couleurs[0])
        couleur(u, SECONDE, e.couleurs[1])
        couleur(u, FOND, e.couleurs[2])
        u[LOOK] = e.variante.toFloat(); u[LOOK + 1] = e.intensite; u[LOOK + 3] = 1f
        u.fill(1f, PHOTO, PHOTO + 4)
        u[SUJET + 3] = Math.floorMod(s.nombreTemps, 1_024).toFloat()
        s.bandes.copyInto(u, BANDES)
        s.onde.copyInto(u, ONDE)
        u[COUCHE + 1] = 1f; u[COUCHE + 3] = 1f
        u[FORME + 2] = e.part; u[FORME + 3] = s.depuis
        s.niveau1.copyInto(u, NIVEAU1)
        u[NIVEAU1 + 3] = m.humeur.ordinal.toFloat()
        s.niveau2.copyInto(u, NIVEAU2)
        u[NIVEAU2 + 7] = s.nouveaute
        s.attaques.copyInto(u, ATTAQUE)
        u[ATTAQUE + 3] = s.couleur
        s.notes.copyInto(u, NOTES)
        u[LIEU] = m.dansLeTemps; u[LIEU + 1] = m.dansLaMesure
        u[LIEU + 2] = m.avancement; u[LIEU + 3] = m.suivantDans.coerceAtMost(600f)
        u[MORCEAU] = e.graine; u[MORCEAU + 1] = s.tonalite.toFloat()
        u[MORCEAU + 2] = m.niveau; u[MORCEAU + 3] = s.bruit
        u[MARCHE] = if (e.duree > 0) (e.position / e.duree).coerceIn(0.0, 1.0).toFloat() else 0f
        u[MARCHE + 1] = (m.mesure % 4_096).toFloat()
        u[MARCHE + 2] = (m.passage % 256).toFloat()
        u[MARCHE + 3] = if (e.carte != null) 1f else 0f
        s.cretes.copyInto(u, CRETES)
        u[ALLER] = (e.chemin % 8_192.0).toFloat(); u[ALLER + 1] = e.dt
        u[ALLER + 2] = if (s.bpm > 30f) s.bpm else 100f
        u[COTE + 3] = if (e.effets) 1f else 0f
        cielOrdinaire.ranger(u, CIEL)
    }

    /** Les frappes, là où les animations sans caméra les attendent. */
    fun frappes(u: FloatArray, s: Son, part: Float) {
        for (i in 0 until 4) u[HAUT + i] = s.frappes[i]
        u[DEVANT] = s.frappes[4]; u[DEVANT + 1] = s.frappes[5]
        u[DEVANT + 2] = s.elan; u[DEVANT + 3] = part
    }
}
