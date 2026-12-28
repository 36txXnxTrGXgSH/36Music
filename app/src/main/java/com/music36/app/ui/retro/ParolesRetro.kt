package com.music36.app.ui.retro

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.music36.app.data.Paroles
import com.music36.app.data.formaterDuree
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive

/**
 * Les paroles, dans la vue Rétro.
 *
 * Elles défilent seules. Tourner la molette désigne une autre ligne, et le centre y emmène la
 * lecture ; sans autre geste, l'écran revient à la ligne chantée.
 *
 * ⚠️ La liste ne se fait pas défiler au doigt : comme partout ici, c'est la molette qui commande.
 */
@Composable
internal fun EcranParolesRetro(
    paroles: Paroles?,
    titre: String,
    enLecture: Boolean,
    /** La ligne désignée à la molette, `null` quand on suit le chant. */
    ligneChoisie: Int?,
    position: () -> Long
) {
    Column(Modifier.fillMaxSize().testTag("paroles_retro")) {
        BarreTitreRetro(titre, enLecture)
        LignesDeParoles(paroles, ligneChoisie, position, Modifier.fillMaxSize())
    }
}

/** Le texte lui-même : sur son écran, ou à la place de la pochette dans le lecteur. */
@Composable
internal fun LignesDeParoles(
    paroles: Paroles?, ligneChoisie: Int?, position: () -> Long, modifier: Modifier
) {
    var chantee by remember(paroles) { mutableIntStateOf(paroles?.ligneA(position()) ?: -1) }
    // ⚠️ Dix fois par seconde, et sur cet écran seulement : l'état de lecture n'est rafraîchi que
    // deux fois par seconde, ce qui ferait passer les lignes en retard.
    LaunchedEffect(paroles) {
        while (isActive && paroles?.synchronisees == true) {
            chantee = paroles.ligneA(position())
            delay(100)
        }
    }

    Box(modifier.testTag("lignes_paroles")) {
        if (paroles == null) {
            Box(Modifier.fillMaxSize().padding(16.dp), contentAlignment = Alignment.Center) {
                Text(
                    "Pas de paroles pour ce titre.\n\nPosez un fichier .lrc du même nom à côté " +
                        "du morceau : 36Music le trouvera tout seul.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center
                )
            }
            return@Box
        }

        val liste = rememberLazyListState()
        val visee = (ligneChoisie ?: chantee).coerceIn(0, paroles.lignes.lastIndex)
        LaunchedEffect(visee, paroles) { liste.animateScrollToItem(visee) }

        BoxWithConstraints(Modifier.fillMaxSize()) {
            // La ligne en cours se tient au tiers de l'écran : on lit ce qui vient, pas ce qui
            // est passé.
            val haut = maxHeight / 3
            LazyColumn(
                state = liste,
                userScrollEnabled = false,
                contentPadding = PaddingValues(top = haut, bottom = maxHeight - haut),
                modifier = Modifier.fillMaxSize()
            ) {
                itemsIndexed(paroles.lignes) { index, ligne ->
                    val designee = index == ligneChoisie
                    val active = index == chantee
                    Text(
                        text = when {
                            designee && paroles.synchronisees ->
                                "${formaterDuree(ligne.instant)}  ${ligne.texte.ifBlank { "♪" }}"
                            else -> ligne.texte.ifBlank { if (paroles.synchronisees) "♪" else " " }
                        },
                        style = if (active) MaterialTheme.typography.titleLarge
                        else MaterialTheme.typography.bodyLarge,
                        fontWeight = if (active) FontWeight.Bold else FontWeight.Normal,
                        color = when {
                            designee -> MaterialTheme.colorScheme.tertiary
                            active -> MaterialTheme.colorScheme.primary
                            !paroles.synchronisees -> MaterialTheme.colorScheme.onSurface
                            else -> MaterialTheme.colorScheme.onSurfaceVariant
                        },
                        textAlign = TextAlign.Center,
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp, vertical = 6.dp)
                    )
                }
            }
        }
    }
}
