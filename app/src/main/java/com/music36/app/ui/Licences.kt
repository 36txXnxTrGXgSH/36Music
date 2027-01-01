package com.music36.app.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.music36.app.R

/**
 * Les licences des composants tiers.
 *
 * ⚠️ Apache 2.0 et BSD demandent que leur texte accompagne l'application : il est dans
 * `res/raw/licences.txt`, recopié tel quel, et ne se traduit ni ne se résume.
 */
@Composable
fun DialogueLicences(onFermer: () -> Unit) {
    val contexte = LocalContext.current
    val paragraphes = remember {
        enParagraphes(contexte.resources.openRawResource(R.raw.licences).bufferedReader().use { it.readText() })
    }
    AlertDialog(
        onDismissRequest = onFermer,
        title = { Text("Licences des composants") },
        text = {
            Column(
                Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                paragraphes.forEach {
                    if (it.startsWith("====")) HorizontalDivider()
                    else Text(it, style = MaterialTheme.typography.bodySmall)
                }
            }
        },
        confirmButton = { TextButton(onClick = onFermer) { Text("Fermer") } }
    )
}

/**
 * Ces textes sont coupés à 72 signes : sur un téléphone, chaque ligne se couperait deux fois. On
 * recolle les lignes d'un paragraphe ; pas un mot ne change, et les puces gardent leur ligne.
 */
internal fun enParagraphes(texte: String): List<String> = texte.lines().joinToString("\n")
    .split(Regex("""\n\s*\n"""))
    .map { it.trim().replace(Regex("""\s*\n\s*+(?!\*)"""), " ") }
    .filter { it.isNotEmpty() }
