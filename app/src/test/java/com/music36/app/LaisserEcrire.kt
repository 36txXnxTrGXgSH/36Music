package com.music36.app

import android.os.Looper
import androidx.media3.common.util.UnstableApi
import kotlinx.coroutines.launch
import org.robolectric.Shadows.shadowOf

/**
 * Attend que les réglages en chemin soient enregistrés.
 *
 * ⚠️ Leur fichier est partagé par tous les essais d'une classe : une écriture laissée en plan quand
 * l'essai se termine retient la suivante, et l'application de l'essai d'après ne démarre jamais.
 */
@UnstableApi
internal fun laisserEcrire(app: Music36App) {
    val derniere = app.portee.launch { app.reglages.modifier { it } }
    while (!derniere.isCompleted) {
        shadowOf(Looper.getMainLooper()).idle()
        Thread.sleep(5)
    }
}
