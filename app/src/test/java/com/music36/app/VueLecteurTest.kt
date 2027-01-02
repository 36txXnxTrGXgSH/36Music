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
import com.music36.app.ui.retro.Dossier
import com.music36.app.ui.retro.Hasard
import com.music36.app.ui.retro.Toucher
import com.music36.app.ui.retro.apres
import com.music36.app.ui.retro.choixEnVue
import com.music36.app.ui.retro.demandeVisuelle
import com.music36.app.ui.retro.dossierEnVue
import com.music36.app.visuels.Demande
import com.music36.app.visuels.Famille
import com.music36.app.visuels.Visuel
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** Pochette, animations et paroles : une seule valeur, quel que soit l'endroit d'où on la change. */
class VueLecteurTest {

    private val hasard = Hasard(36)
    private fun EtatReglages.un(relief: Boolean = true, paroles: Boolean = true) =
        apres(Toucher.ANIMATION, relief, paroles, hasard)
    private fun EtatReglages.deux(relief: Boolean = true) = apres(Toucher.DOSSIER, relief, true, hasard)
    private fun EtatReglages.trois(relief: Boolean = true) = apres(Toucher.HASARD, relief, true, hasard)

    /** Les dossiers traversés à deux doigts, jusqu'à repasser par le premier. `null` : la pochette. */
    private fun tour(depart: EtatReglages, relief: Boolean): List<Dossier?> {
        val suite = ArrayList<Dossier?>()
        var r = depart
        do {
            r = r.deux(relief)
            suite += r.dossierEnVue(relief)
        } while ((suite.size == 1 || suite.last() != suite.first()) && suite.size < 50)
        return suite.dropLast(1)
    }

    @Test
    fun `deux doigts font le tour des dossiers, puis la pochette`() {
        assertEquals(Dossier.entries + null, tour(EtatReglages(), relief = true))
        // Sans carte graphique capable, il ne reste qu'un dossier.
        assertEquals(listOf(Dossier.POCHETTE, null), tour(EtatReglages(), relief = false))
        // Diaporama et Texte sont des dossiers à part entière, après celui qui les range.
        assertEquals(
            listOf(Dossier.IMAGES, Dossier.DIAPORAMA, Dossier.TEXTE, Dossier.CLASSIQUES), Dossier.entries.subList(4, 8)
        )
    }

    @Test
    fun `en animation seule, le tour ne passe pas par la pochette`() {
        val depart = EtatReglages().avecFond(FondLecteur.ANIMATION_SEULE)
        assertTrue(depart.animationSeule)
        assertEquals(0, depart.vueLecteur)
        assertEquals(Dossier.entries.toSet(), tour(depart, relief = true).toSet())
    }

    @Test
    fun `un doigt reste dans le dossier, et montre tout avant de se repeter`() {
        for (d in Dossier.entries) {
            val contenu = d.contenu(true)
            var r = EtatReglages().avecVisuel(Demande.Une(Visuel.BUEE, 0))
            while (r.dossierEnVue(true) != d) r = r.deux()
            val rangs = ArrayList<Int>()
            repeat(contenu.size * 3) {
                val avant = r.choixEnVue(true)
                r = r.un()
                assertEquals("$d", d, r.dossierEnVue(true))
                assertNotEquals("$d : toujours autre chose", avant, r.choixEnVue(true))
                rangs += d.rangDe(r.choixEnVue(true), contenu)
            }
            assertEquals("$d : rien n'est oublié", contenu.indices.toSet(), rangs.toSet())
            if (contenu.size > 1) assertTrue("$d : jamais deux fois de suite", rangs.zipWithNext().all { it.first != it.second })
        }
    }

    @Test
    fun `les dossiers se partagent toutes les animations, chacune une fois`() {
        val tout = Dossier.entries.flatMap { it.contenu(true).flatten() }
        assertEquals(tout.size, tout.toSet().size)
        for (v in Visuel.entries) assertTrue(v.nom, tout.any { (it.demande as? Demande.Une)?.visuel == v })
        assertTrue(tout.none { it.demande == Demande.Automatique })
        // Un effet retiré ne sort jamais.
        assertTrue(tout.mapNotNull { it.demande as? Demande.Une }
            .all { it.visuel.variantes.isEmpty() || it.visuel.variantes[it.variante].isNotEmpty() })
        for (d in Dossier.entries) for (c in d.contenu(true).flatten()) assertEquals(d, Dossier.de(c))
    }

    @Test
    fun `un titre sans paroles ne tire jamais une animation de paroles`() {
        var r = EtatReglages().avecVisuel(Demande.Une(Visuel.VISAGE, 0))
        repeat(20) {
            r = r.un(paroles = false)
            assertEquals(Visuel.POCHETTE, (r.demandeVisuelle as Demande.Une).visuel.takeIf { it != Visuel.VISAGE } ?: Visuel.POCHETTE)
        }
        r = r.avecVisuel(Demande.Automatique)
        repeat(60) {
            r = r.un(paroles = false)
            assertFalse(r.choixEnVue(true)!!.chante)
        }
    }

    @Test
    fun `trois doigts lancent le mode aleatoire, puis gardent l'animation a l'ecran`() {
        val buee = EtatReglages().avecVisuel(Demande.Une(Visuel.BUEE, 1))
        var r = buee.trois()
        assertTrue(r.animationsAuHasard)
        assertEquals("lancé sur l'animation en cours", buee.visuel, r.visuel)
        // Un et deux doigts ne l'arrêtent pas, et il ne passe jamais par la pochette.
        repeat(25) {
            r = r.un().deux()
            assertTrue(r.animationsAuHasard)
            assertTrue(r.choixEnVue(true) != null)
        }
        val fin = r.trois()
        assertFalse(fin.animationsAuHasard)
        assertEquals(r.choixEnVue(true), fin.choixEnVue(true))
        // Depuis la pochette, il reprend la dernière animation regardée.
        assertEquals(buee.visuel, buee.avecAnimation(null).trois().visuel)
        assertTrue(buee.avecAnimation(null).trois().choixEnVue(true) != null)
        // Choisir soi-même une animation l'arrête.
        assertFalse(r.avecVisuel(Demande.Une(Visuel.BUEE, 0)).animationsAuHasard)
        assertFalse(r.avecFond(FondLecteur.PAROLES).animationsAuHasard)
    }

    @Test
    fun `le vinyle du lecteur devient Vinyle sans platine, dans les Classiques`() {
        val ancien = EtatReglages(vueLecteur = AnimationRetro.VINYLE.ordinal, animation = AnimationRetro.VINYLE.ordinal)
        assertEquals(AnimationRetro.VISUEL, ancien.animationEnVue(true))
        assertEquals("Vinyle sans platine, disque noir", ancien.nomDeLaVue(true))
        assertEquals(Dossier.CLASSIQUES, ancien.dossierEnVue(true))
        assertTrue(Demande.duRayon(Famille.CLASSIQUES).any { it.nom == "Vinyle sans platine" })
        assertFalse(AnimationRetro.VINYLE in AnimationRetro.petites(true))
        // Sans carte graphique capable, il reste celui d'avant.
        assertEquals(AnimationRetro.VINYLE, ancien.animationEnVue(false))
        assertTrue(AnimationRetro.VINYLE in AnimationRetro.petites(false))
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
        val retour = generateSequence(floue) { it.deux() }.drop(1)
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
        assertEquals(FondLecteur.COULEUR, paroles.un().fondChoisi)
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
    fun `depuis la pochette, un doigt rend la derniere animation regardee`() {
        val depart = EtatReglages().avecVisuel(Demande.Une(Visuel.PAYSAGE, 2))
        assertEquals("Paysage 3D, océan", depart.nomDeLaVue(true))
        assertEquals(depart, depart.avecAnimation(null).un())
        assertEquals(depart, depart.avecFond(FondLecteur.PAROLES).un())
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
