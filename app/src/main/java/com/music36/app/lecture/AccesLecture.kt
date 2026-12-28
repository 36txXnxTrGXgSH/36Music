package com.music36.app.lecture

import android.content.Context
import android.content.pm.PackageManager
import android.os.Process
import androidx.core.app.NotificationManagerCompat

/**
 * Qui peut lire la file et commander la lecture.
 *
 * Le service est exposé — la notification, le casque et les montres en ont besoin —, donc n'importe
 * quelle application installée peut s'y présenter. On n'ouvre qu'à celles qui ont déjà ce droit
 * ailleurs : le système, celles qui portent `MEDIA_CONTENT_CONTROL`, et celles à qui l'utilisateur a
 * donné l'accès aux notifications (montre, voiture, connexion à un ordinateur).
 *
 * ⚠️ On juge sur l'**uid**, jamais sur le nom de paquet : ce nom est fourni par l'application qui
 * se connecte, elle peut écrire ce qu'elle veut. C'est aussi pourquoi `ControllerInfo.isTrusted`
 * ne suffit pas.
 */
internal fun accesALaLecture(
    uid: Int,
    uidMaison: Int,
    controleMedia: (Int) -> Boolean,
    litLesNotifications: (Int) -> Boolean
): Boolean = when {
    uid == uidMaison -> true
    // Avant Android 9, le système ne dit pas qui commande depuis l'écran verrouillé ou le casque.
    uid < 0 -> true
    // Bluetooth, téléphone, système : sous 10 000, quel que soit l'utilisateur du téléphone.
    uid % UIDS_PAR_UTILISATEUR < Process.FIRST_APPLICATION_UID -> true
    else -> controleMedia(uid) || litLesNotifications(uid)
}

internal fun Context.accesALaLecture(uid: Int): Boolean = accesALaLecture(
    uid = uid,
    uidMaison = Process.myUid(),
    controleMedia = {
        checkPermission(CONTROLE_MEDIA, -1, it) == PackageManager.PERMISSION_GRANTED
    },
    litLesNotifications = {
        val paquets = packageManager.getPackagesForUid(it).orEmpty()
        NotificationManagerCompat.getEnabledListenerPackages(this).any(paquets::contains)
    }
)

private const val UIDS_PAR_UTILISATEUR = 100_000
private const val CONTROLE_MEDIA = "android.permission.MEDIA_CONTENT_CONTROL"
