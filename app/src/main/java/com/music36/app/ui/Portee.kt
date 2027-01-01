package com.music36.app.ui

import android.util.Log
import android.widget.Toast
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.ContextCompat
import kotlinx.coroutines.CoroutineExceptionHandler
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob

/**
 * La portée des gestes d'un écran : un geste qui échoue le dit, il ne ferme pas l'application.
 *
 * ⚠️ `rememberCoroutineScope()` tout court n'a pas de filet : téléphone plein, un appui sur le cœur
 * arrêtait l'application, et la musique avec.
 *
 * ⚠️ Le `SupervisorJob` compte autant que le filet : sans lui, l'échec annulait la portée, puis celle de
 * Compose au-dessus d'elle, et plus aucun écran ne se redessinait jusqu'à la fermeture de l'application.
 */
@Composable
fun rememberPortee(): CoroutineScope {
    val contexte = LocalContext.current.applicationContext
    val cadre = rememberCoroutineScope()
    return remember(cadre) {
        val filet = CoroutineExceptionHandler { _, erreur ->
            Log.e("36Music", "Geste interrompu", erreur)
            ContextCompat.getMainExecutor(contexte).execute {
                Toast.makeText(
                    contexte, "Le changement n'a pas pu être enregistré. La mémoire est peut-être pleine.",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
        CoroutineScope(cadre.coroutineContext + SupervisorJob(cadre.coroutineContext[Job]) + filet)
    }
}
