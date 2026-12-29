package com.music36.app

import com.music36.app.data.EtatReglages
import com.music36.app.data.FondLecteur
import com.music36.app.data.VUE_PAROLES
import com.music36.app.data.VUE_POCHETTE
import com.music36.app.ui.retro.AnimationRetro
import com.music36.app.ui.retro.animationEnVue
import com.music36.app.ui.retro.animationSeule
import com.music36.app.ui.retro.avecAnimation
import com.music36.app.ui.retro.avecFond
import com.music36.app.ui.retro.avecVisuel
import com.music36.app.ui.retro.fondChoisi
import com.music36.app.ui.retro.fondLecteur
import com.music36.app.ui.retro.nomDeLaVue
import com.music36.app.ui.retro.parolesEnVue
import com.music36.app.ui.retro.vueSuivante
import com.music36.app.visuels.Demande
import com.music36.app.visuels.Famille
import com.music36.app.visuels.Visuel
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** Pochette, animations et paroles : une seule valeur, quel que soit l'endroit d'où on la change. */
class VueLecteurTest {

    private fun tour(depart: EtatReglages, relief: Boolean): List<Int> {
        val vues = ArrayList<Int>()
        var r = depart
        do {
            r = r.vueSuivante(relief)
            vues += r.vueLecteur
        } while (r.vueLecteur != depart.vueLecteur && vues.size < 50)
        return vues
    }

    @Test
    fun `toucher l'ecran passe par toutes les animations, puis les paroles, puis la pochette`() {
        assertEquals(
            AnimationRetro.entries.map { it.ordinal } + VUE_PAROLES + VUE_POCHETTE,
            tour(EtatReglages(), relief = true)
        )
        // Sans carte graphique capable, le relief est sauté.
        assertEquals(
            AnimationRetro.entries.filter { !it.relief }.map { it.ordinal } + VUE_PAROLES + VUE_POCHETTE,
            tour(EtatReglages(), relief = false)
        )
    }

    @Test
    fun `en animation seule, le tour ne passe pas par la pochette`() {
        val depart = EtatReglages().avecFond(FondLecteur.ANIMATION_SEULE)
        assertTrue(depart.animationSeule)
        assertEquals(0, depart.vueLecteur)
        val vues = tour(depart, relief = true)
        assertFalse(VUE_POCHETTE in vues)
        assertTrue(VUE_PAROLES in vues)
    }

    @Test
    fun `un fond uni garde l'animation, la pochette floutee l'eteint`() {
        val anime = EtatReglages().avecAnimation(AnimationRetro.ONDES)
        for (fond in listOf(FondLecteur.DEFAUT, FondLecteur.COULEUR, FondLecteur.ANIMATION_SEULE)) {
            assertEquals("$fond", AnimationRetro.ONDES, anime.avecFond(fond).animationEnVue(true))
        }
        val floue = anime.avecFond(FondLecteur.POCHETTE_FLOUE)
        assertNull(floue.animationEnVue(true))
        assertEquals(FondLecteur.POCHETTE_FLOUE, floue.fondChoisi)
        // Et l'animation choisie ensuite laisse retrouver le fond flouté au bout du tour.
        val retour = generateSequence(floue) { it.vueSuivante(true) }.drop(1)
            .first { it.vueLecteur == VUE_POCHETTE }
        assertEquals(FondLecteur.POCHETTE_FLOUE, retour.fondLecteur)
    }

    @Test
    fun `les paroles se choisissent comme un fond et rendent le precedent`() {
        val couleur = EtatReglages().avecFond(FondLecteur.COULEUR)
        val paroles = couleur.avecFond(FondLecteur.PAROLES)
        assertTrue(paroles.parolesEnVue)
        assertEquals(FondLecteur.PAROLES, paroles.fondChoisi)
        assertEquals("Paroles", paroles.nomDeLaVue(true))
        assertEquals(FondLecteur.COULEUR, paroles.vueSuivante(true).fondChoisi)
        assertFalse(paroles.avecFond(FondLecteur.DEFAUT).parolesEnVue)
    }

    @Test
    fun `aucune animation rend la pochette, meme depuis l'animation seule`() {
        val r = EtatReglages().avecFond(FondLecteur.ANIMATION_SEULE).avecAnimation(null)
        assertEquals(VUE_POCHETTE, r.vueLecteur)
        assertEquals(FondLecteur.DEFAUT, r.fondLecteur)
    }

    @Test
    fun `une valeur inconnue ne vide pas l'ecran`() {
        assertEquals(FondLecteur.DEFAUT, EtatReglages(fondLecteurRetro = 99).fondLecteur)
        assertFalse(EtatReglages(vueLecteur = AnimationRetro.TUNNEL.ordinal).animationEnVue(false)!!.relief)
    }

    @Test
    fun `toucher feuillette le rayon d'une grande animation, puis passe aux paroles`() {
        val depart = EtatReglages().avecVisuel(Demande.Une(Visuel.PAYSAGE, 2))
        assertEquals("Paysage 3D, océan", depart.nomDeLaVue(true))
        val rayon = Demande.duRayon(Famille.RELIEF).size
        val vues = generateSequence(depart) { it.vueSuivante(true) }.take(rayon + 1).toList()
        assertEquals("Ville 3D, tours de spectre", vues[1].nomDeLaVue(true))
        assertTrue(vues.dropLast(1).all { it.vueLecteur == AnimationRetro.VISUEL.ordinal })
        assertEquals(rayon, vues.dropLast(1).map { it.visuel }.distinct().size)
        assertTrue(vues.last().parolesEnVue)
        // Revenir plus tard : la dernière regardée est toujours là.
        assertEquals(vues[rayon - 1].visuel, vues.last().visuel)
    }

    @Test
    fun `les rangs enregistres ne bougent pas`() {
        // Un rang déplacé changerait le choix de qui met à jour.
        assertEquals(
            listOf("DEFAUT", "POCHETTE_FLOUE", "COULEUR", "ANIMATION_SEULE", "PAROLES"),
            FondLecteur.entries.map { it.name }
        )
        assertEquals(
            listOf("SPECTRE", "HALO", "ONDES", "VINYLE", "AIGUILLES", "PLATEFORME", "PAYSAGE", "TUNNEL", "COURONNE",
                "VISUEL"),
            AnimationRetro.entries.map { it.name }
        )
    }
}
