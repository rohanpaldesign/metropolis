// Metropolis · SwiftUI exemplar controls (iOS)
// Bind everything to the generated tokens in tokens/dist/Metropolis.swift
// (the `Metro` enum). Use these two as the pattern for every other control:
// flat, square (cornerRadius 0), 2px border, one accent, no shadow, and the
// Metro press feel (scale down slightly on press rather than highlight).

import SwiftUI

// MARK: - Button

enum MetroButtonVariant { case outline, accent }

struct MetroButtonStyle: ButtonStyle {
    var variant: MetroButtonVariant = .outline
    func makeBody(configuration: Configuration) -> some View {
        let accent = variant == .accent
        configuration.label
            .font(.custom(Metro.font, size: Metro.typeBody).weight(.light))
            .foregroundColor(accent ? .white : Metro.darkFg)
            .padding(.vertical, 10).padding(.horizontal, 22)
            .background(accent ? Metro.accent : Color.clear)
            .overlay(Rectangle().stroke(accent ? Metro.accent : Metro.darkFg, lineWidth: 2))
            .cornerRadius(Metro.radius) // 0 — square
            .scaleEffect(configuration.isPressed ? 0.985 : 1)      // the Metro press
            .animation(.easeOut(duration: Metro.motionFast), value: configuration.isPressed)
    }
}

extension View {
    /// `Button("save") { … }.metroButton(.accent)`
    func metroButton(_ variant: MetroButtonVariant = .outline) -> some View {
        buttonStyle(MetroButtonStyle(variant: variant))
    }
}

// MARK: - Toggle

/// Honest on/off. Square track, accent fill when on, state word beside it.
struct MetroToggle: View {
    let title: String
    @Binding var isOn: Bool
    var body: some View {
        HStack(spacing: 12) {
            ZStack(alignment: isOn ? .trailing : .leading) {
                Rectangle()
                    .fill(isOn ? Metro.accent : Color.clear)
                    .overlay(Rectangle().stroke(isOn ? Metro.accent : Metro.darkFg, lineWidth: 2))
                    .frame(width: 54, height: 24)
                Rectangle()
                    .fill(isOn ? .white : Metro.darkFg)
                    .frame(width: 14, height: 14)
                    .padding(3)
            }
            .animation(.easeOut(duration: Metro.motionFast), value: isOn)
            Text(isOn ? "on" : "off").foregroundColor(Metro.darkSubtle)
        }
        .contentShape(Rectangle())
        .onTapGesture { isOn.toggle() }
        .accessibilityElement()
        .accessibilityLabel(title)
        .accessibilityValue(isOn ? "on" : "off")
        .accessibilityAddTraits(.isButton)
    }
}
