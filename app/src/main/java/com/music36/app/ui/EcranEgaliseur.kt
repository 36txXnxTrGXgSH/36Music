package com.music36.app.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AssistChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.media3.common.util.UnstableApi
import com.music36.app.data.EtatReglages
import com.music36.app.data.avecBande
import com.music36.app.data.libelleDeBande
import com.music36.app.data.niveauDeBande
import com.music36.app.data.texteDeBande

/**
 * Égaliseur graphique, correcteur de graves, spatialisation et gain.
 *
 * Les bandes et leur plage viennent du matériel : un téléphone en propose cinq, un autre dix.
 * Tant que l'égaliseur est éteint, aucun effet n'est inséré dans la chaîne audio — c'est ce qui
 * garantit qu'un FLAC 24 bits sort intact par défaut.
 */
@UnstableApi
@Composable
fun EcranEgaliseur() {
    val actions = LocalActions.current
    val enregistres = LocalReglages.current
    val egaliseur = actions.app.egaliseur
    val infos by egaliseur.infos.collectAsStateWithLifecycle()

    // ⚠️ Chaque enregistrement réécrit tout le fichier de réglages, file mémorisée comprise : un par
    // mouvement du doigt, et le curseur traînait derrière lui. Pendant le geste, on donne donc la
    // valeur essayée à l'égaliseur lui-même, pour l'entendre, et on n'enregistre qu'à la fin.
    var essai by remember { mutableStateOf<EtatReglages?>(null) }
    var enGeste by remember { mutableStateOf(false) }
    val reglages = essai ?: enregistres
    fun essayer(changement: (EtatReglages) -> EtatReglages) {
        enGeste = true
        essai = changement(essai ?: enregistres).also { egaliseur.appliquer(it) }
    }
    fun enregistrer() {
        enGeste = false
        val choisis = essai ?: return
        actions.depot.modifierReglages {
            it.copy(
                egaliseurPreset = choisis.egaliseurPreset,
                egaliseurBandes = choisis.egaliseurBandes,
                bassBoost = choisis.bassBoost,
                virtualiseur = choisis.virtualiseur,
                gainSonore = choisis.gainSonore
            )
        }
    }
    LaunchedEffect(enregistres) {
        // La place dans le titre s'enregistre aussi, en pleine lecture : le service vient alors de
        // remettre l'ancienne valeur à l'égaliseur.
        if (enGeste) essai?.let { egaliseur.appliquer(it) } else essai = null
    }

    EchafaudageDetail(titre = "Égaliseur") { marges ->
        Column(
            Modifier
                .fillMaxSize()
                .padding(marges)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp)
        ) {
            Row(
                Modifier.fillMaxWidth().padding(vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(Modifier.weight(1f)) {
                    Text("Activer l'égaliseur", style = MaterialTheme.typography.titleMedium)
                    Text(
                        "Éteint, le son n'est retouché par rien.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Switch(
                    modifier = Modifier.semantics { contentDescription = "Activer l'égaliseur" },
                    checked = reglages.egaliseurActif,
                    onCheckedChange = { actif ->
                        actions.depot.modifierReglages { it.copy(egaliseurActif = actif) }
                    }
                )
            }

            if (!reglages.egaliseurActif) {
                Text(
                    "L'égaliseur est désactivé.",
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(vertical = 24.dp)
                )
                return@Column
            }

            if (!infos.disponible) {
                Text(
                    "Aucun égaliseur disponible sur cet appareil, ou lecture non démarrée. " +
                        "Lancez un titre puis revenez ici.",
                    color = MaterialTheme.colorScheme.error,
                    modifier = Modifier.padding(vertical = 16.dp)
                )
                return@Column
            }

            if (infos.presets.isNotEmpty()) {
                Text("Préréglages", style = MaterialTheme.typography.titleSmall)
                Row(
                    Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    infos.presets.forEachIndexed { index, nom ->
                        AssistChip(
                            onClick = {
                                actions.depot.modifierReglages {
                                    it.copy(egaliseurPreset = index, egaliseurBandes = "")
                                }
                            },
                            label = { Text(nom) }
                        )
                    }
                }
                HorizontalDivider(Modifier.padding(vertical = 12.dp))
            }

            infos.bandes.forEachIndexed { index, frequence ->
                val niveau = niveauDeBande(reglages, index)
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        libelleDeBande(frequence),
                        style = MaterialTheme.typography.labelSmall,
                        modifier = Modifier.width(64.dp)
                    )
                    Slider(
                        value = niveau,
                        onValueChange = { valeur ->
                            essayer { avecBande(it, index, valeur, infos.bandes.size) }
                        },
                        onValueChangeFinished = ::enregistrer,
                        valueRange = infos.gainMin.toFloat()..infos.gainMax.toFloat(),
                        modifier = Modifier.weight(1f).semantics {
                            contentDescription = libelleDeBande(frequence)
                            stateDescription = texteDeBande(niveau)
                        }
                    )
                    Text(
                        texteDeBande(niveau),
                        style = MaterialTheme.typography.labelSmall,
                        textAlign = TextAlign.End,
                        modifier = Modifier.width(64.dp)
                    )
                }
            }

            HorizontalDivider(Modifier.padding(vertical = 12.dp))
            CurseurEffet(
                "Correcteur de graves",
                reglages.bassBoost,
                0..1000,
                ::enregistrer
            ) { valeur -> essayer { it.copy(bassBoost = valeur) } }

            CurseurEffet(
                "Spatialisation",
                reglages.virtualiseur,
                0..1000,
                ::enregistrer
            ) { valeur -> essayer { it.copy(virtualiseur = valeur) } }

            CurseurEffet(
                "Gain sonore (mB)",
                reglages.gainSonore,
                0..2000,
                ::enregistrer
            ) { valeur -> essayer { it.copy(gainSonore = valeur) } }

            Text(
                "Le déchargement audio vers le processeur de signal est automatiquement " +
                    "désactivé tant que l'égaliseur est allumé : les deux sont incompatibles.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(vertical = 16.dp)
            )
            Spacer(Modifier.height(60.dp))
        }
    }
}

@Composable
private fun CurseurEffet(
    libelle: String,
    valeur: Int,
    plage: IntRange,
    onFini: () -> Unit,
    onChange: (Int) -> Unit
) {
    Column(Modifier.padding(vertical = 4.dp)) {
        val part = "${valeur * 100 / plage.last} %"
        Text("$libelle : $part", style = MaterialTheme.typography.labelLarge)
        Slider(
            value = valeur.toFloat(),
            onValueChange = { onChange(it.toInt()) },
            onValueChangeFinished = onFini,
            valueRange = plage.first.toFloat()..plage.last.toFloat(),
            modifier = Modifier.semantics {
                contentDescription = libelle
                stateDescription = part
            }
        )
    }
}
