package com.music36.app.lecture

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.media3.common.util.UnstableApi
import androidx.media3.session.MediaButtonReceiver
import com.music36.app.Music36App
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withTimeoutOrNull

/**
 * Le bouton « lecture » d'un casque ou d'une voiture, quand l'application ne tourne pas.
 *
 * ⚠️ Celui de media3 réveille le service à tous les coups. Or Android ferme l'application si le service, une
 * fois réveillé, n'a rien à jouer : on ne le réveille donc que si la file d'hier existe encore.
 */
@UnstableApi
class BoutonDuCasque : BroadcastReceiver() {
    override fun onReceive(contexte: Context, demande: Intent) {
        val application = contexte.applicationContext as Music36App
        val file = runBlocking { withTimeoutOrNull(4_000) { runCatching { application.fileDHier() }.getOrNull() } }
        if (file?.first.isNullOrEmpty()) return
        MediaButtonReceiver().onReceive(contexte, demande)
    }
}
