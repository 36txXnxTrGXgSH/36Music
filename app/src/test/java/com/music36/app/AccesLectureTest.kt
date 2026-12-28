package com.music36.app

import com.music36.app.lecture.accesALaLecture
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** Une application quelconque ne lit pas la file ; le système et les appareils reliés, si. */
class AccesLectureTest {

    private fun acces(uid: Int, controle: Set<Int> = emptySet(), notifications: Set<Int> = emptySet()) =
        accesALaLecture(uid, 10_300, controle::contains, notifications::contains)

    @Test
    fun `une application ordinaire est refusee`() {
        assertFalse(acces(10_400))
        assertFalse(acces(1_010_400))
        // Le droit d'une autre ne profite pas à celle-ci.
        assertFalse(acces(10_400, controle = setOf(10_401), notifications = setOf(10_402)))
    }

    @Test
    fun `l'application, le systeme et le Bluetooth passent`() {
        assertTrue(acces(10_300))
        assertTrue(acces(1_000))
        assertTrue(acces(1_002))
        assertTrue(acces(1_001_002))
    }

    @Test
    fun `avant Android 9 l'appelant inconnu passe`() = assertTrue(acces(-1))

    @Test
    fun `l'ecran verrouille et la montre passent`() {
        assertTrue(acces(10_150, controle = setOf(10_150)))
        assertTrue(acces(10_500, notifications = setOf(10_500)))
    }
}
