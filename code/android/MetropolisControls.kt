// Metropolis · Jetpack Compose exemplar controls (Android)
// Bind everything to the generated tokens in tokens/dist/Metropolis.kt (the
// `Metro` object). Use these two as the pattern for every other control: flat,
// square (RectangleShape), 2px border, one accent, no elevation, and the Metro
// press feel (scale down slightly on press).

package design.metropolis.components

import androidx.compose.foundation.*
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RectangleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import design.metropolis.tokens.Metro

enum class MetroVariant { Outline, Accent }

@Composable
fun MetroButton(
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    variant: MetroVariant = MetroVariant.Outline,
    enabled: Boolean = true,
) {
    val accent = variant == MetroVariant.Accent
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    Box(
        modifier
            .scale(if (pressed) 0.985f else 1f)          // the Metro press
            .alpha(if (enabled) 1f else 0.35f)
            .background(if (accent) Metro.Accent else Color.Transparent, RectangleShape)
            .border(2.dp, if (accent) Metro.Accent else Metro.DarkFg, RectangleShape)
            .clickable(enabled, interaction, indication = null) { onClick() }
            .padding(horizontal = 22.dp, vertical = 10.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(label, color = if (accent) Color.White else Metro.DarkFg, fontSize = Metro.typeBody)
    }
}

@Composable
fun MetroToggle(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier
            .semantics { role = Role.Switch; contentDescription = label }
            .clickable { onCheckedChange(!checked) },
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .width(54.dp).height(24.dp)
                .background(if (checked) Metro.Accent else Color.Transparent, RectangleShape)
                .border(2.dp, if (checked) Metro.Accent else Metro.DarkFg, RectangleShape),
            contentAlignment = if (checked) Alignment.CenterEnd else Alignment.CenterStart,
        ) {
            Box(
                Modifier.padding(3.dp).width(14.dp).height(14.dp)
                    .background(if (checked) Color.White else Metro.DarkFg, RectangleShape)
            )
        }
        Spacer(Modifier.width(12.dp))
        Text(if (checked) "on" else "off", color = Metro.DarkSubtle)
    }
}
