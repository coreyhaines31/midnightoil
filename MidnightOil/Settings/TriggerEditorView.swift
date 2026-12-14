import MidnightOilCore
import SwiftUI

struct TriggerEditorView: View {
    @State private var trigger: Trigger
    private let onSave: (Trigger) -> Void
    @Environment(\.dismiss) private var dismiss

    init(trigger: Trigger, onSave: @escaping (Trigger) -> Void) {
        _trigger = State(initialValue: trigger)
        self.onSave = onSave
    }

    var body: some View {
        VStack(spacing: 0) {
            Form {
                Section {
                    TextField("Name", text: $trigger.name, prompt: Text("Name"))
                        .multilineTextAlignment(.leading)
                }

                Section {
                    ConditionList(criteria: $trigger.criteria, emptyText: "Choose when your Mac should stay awake.")
                } header: {
                    InfoLabel("Conditions", info: Help.triggerConditions)
                }

                Section {
                    Toggle(isOn: $trigger.allowsDisplaySleep) {
                        InfoLabel("Allow display sleep", info: Help.allowDisplaySleep)
                    }
                    .help(Help.allowDisplaySleep)
                    if LidState.hasLid {
                        Toggle(isOn: $trigger.staysAwakeWithLidClosed) {
                            InfoLabel("Stay awake with the lid closed", info: Help.Menu.staysAwakeWithLidClosed)
                        }
                        .help(Help.Menu.staysAwakeWithLidClosed)
                    }
                } header: {
                    InfoLabel("Session", info: Help.triggerSessionOptions)
                }
            }
            .formStyle(.grouped)

            Divider()
            HStack {
                if let problem {
                    Text(problem).font(.callout).foregroundStyle(.secondary)
                }
                Spacer()
                Button("Cancel") { dismiss() }
                    .keyboardShortcut(.cancelAction)
                Button("Save") {
                    onSave(trigger)
                    dismiss()
                }
                .keyboardShortcut(.defaultAction)
                .disabled(problem != nil)
            }
            .padding(16)
        }
        .frame(width: 600, height: 470)
    }

    private var problem: String? {
        if trigger.name.isEmpty { return "Enter a trigger name." }
        if trigger.criteria.isEmpty { return "Add at least one condition." }
        return nil
    }
}
