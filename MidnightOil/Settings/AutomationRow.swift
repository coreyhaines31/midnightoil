import SwiftUI

struct AutomationRow: View {
    let name: String
    let summary: String
    @Binding var isEnabled: Bool
    let switchHelp: String
    let editHelp: String
    let removeHelp: String
    let edit: () -> Void
    let remove: () -> Void

    var body: some View {
        HStack(spacing: 12) {
            Toggle(name, isOn: $isEnabled)
                .labelsHidden()
                .help(switchHelp)
            VStack(alignment: .leading, spacing: 2) {
                Text(name).fontWeight(.medium).lineLimit(1).help(name)
                Text(summary)
                    .font(.callout)
                    .foregroundStyle(.secondary)
                    .lineLimit(2)
                    .fixedSize(horizontal: false, vertical: true)
                    .help(summary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            Button("Edit…", action: edit)
                .accessibilityLabel("Edit \(name)")
                .help(editHelp)
            Button(action: remove) {
                Image(systemName: "minus.circle")
                    .frame(width: 22, height: 22)
                    .contentShape(Rectangle())
            }
            .accessibilityLabel("Remove \(name)")
            .help(removeHelp)
            .buttonStyle(.borderless)
            .foregroundStyle(.secondary)
        }
    }
}
