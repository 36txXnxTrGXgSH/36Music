package com.music36.app

import androidx.activity.ComponentActivity
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import com.music36.app.ui.rememberPortee
import kotlinx.coroutines.launch
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowToast
import java.io.IOException

/** Un geste qui échoue (téléphone plein) le dit, et l'écran continue de vivre. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], application = android.app.Application::class)
class PorteeTest {

    @get:Rule
    val regle = createAndroidComposeRule<ComponentActivity>()

    @Test
    fun `un geste qui echoue ne fige pas l'ecran`() {
        regle.setContent {
            val portee = rememberPortee()
            var reussis by remember { mutableStateOf(0) }
            Column {
                Text("rater", Modifier.clickable { portee.launch { throw IOException("plein") } })
                Text("réussir", Modifier.clickable { portee.launch { reussis++ } })
                Text("réussis : $reussis")
            }
        }
        regle.onNodeWithText("rater").performClick()
        regle.waitForIdle()
        assertEquals(1, ShadowToast.shownToastCount())
        regle.onNodeWithText("réussir").performClick()
        regle.onNodeWithText("réussis : 1").assertExists()
        regle.onNodeWithText("réussir").performClick()
        regle.onNodeWithText("réussis : 2").assertExists()
    }
}
