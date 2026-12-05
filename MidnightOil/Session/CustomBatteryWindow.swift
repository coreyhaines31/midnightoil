import AppKit
import MidnightOilCore
import SwiftUI

@MainActor
final class CustomBatteryWindow {
    private var window: NSWindow?

    func show(currentPercent: Int, batteryFloor: Int?, onStart: @escaping (BatteryTarget) -> Void) {
        let view = CustomBatteryView(
            currentPercent: currentPercent,
            batteryFloor: batteryFloor,
            onStart: { [weak self] target in
                onStart(target)
                self?.window?.close()
            },
            onCancel: { [weak self] in self?.window?.close() }
        )
        let window = self.window ?? NSWindow()
        window.contentViewController = NSHostingController(rootView: view)
        window.title = "Keep Awake Until Battery"
        window.styleMask = [.titled, .closable]
        window.isReleasedWhenClosed = false
        window.center()
        self.window = window
        NSApp.activate()
        window.makeKeyAndOrderFront(nil)
    }
}

struct CustomBatteryView: View {
    let currentPercent: Int
    let batteryFloor: Int?
    let onStart: (BatteryTarget) -> Void
    let onCancel: () -> Void
    @State private var percent: Int

    init(
        currentPercent: Int,
        batteryFloor: Int?,
        onStart: @escaping (BatteryTarget) -> Void,
        onCancel: @escaping () -> Void
    ) {
        self.currentPercent = currentPercent
        self.batteryFloor = batteryFloor
        self.onStart = onStart
        self.onCancel = onCancel
        _percent = State(initialValue: currentPercent > 20 ? 20 : 80)
    }

    private var target: BatteryTarget? {
        BatteryTarget(percent: percent, currentPercent: currentPercent)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Battery now: \(currentPercent)%")
                .foregroundStyle(.secondary)
            Stepper("Battery target: \(percent)%", value: $percent, in: 1...100)
                .monospacedDigit()
            Slider(value: Binding(get: { Double(percent) }, set: { percent = Int($0) }), in: 1...100, step: 1)
                .accessibilityLabel("Battery target")
                .accessibilityValue("\(percent)%")
            Text(target.map { "\($0.summary). Then your Mac can sleep normally." }
                ?? "Choose a percentage above or below the current level.")
                .fixedSize(horizontal: false, vertical: true)
            if let batteryFloor {
                Text("Low-battery protection still ends sessions below \(batteryFloor)% while unplugged.")
                    .font(.callout)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
            HStack {
                Spacer()
                Button("Cancel", action: onCancel)
                    .keyboardShortcut(.cancelAction)
                Button("Start") {
                    if let target { onStart(target) }
                }
                .keyboardShortcut(.defaultAction)
                .disabled(target == nil)
            }
        }
        .padding(20)
        .frame(width: 360)
    }
}
