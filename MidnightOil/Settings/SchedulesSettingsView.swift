import MidnightOilCore
import SwiftUI

struct SchedulesSettingsView: View {
    @Bindable var store: ScheduleStore

    @State private var editing: AwakeSchedule?
    @State private var removing: AwakeSchedule?

    var body: some View {
        Form {
            PaneIntro(intro: Help.Pane.schedules)
            ManagedNotice(keys: ["schedules"])

            Section {
                if store.schedules.isEmpty {
                    VStack(spacing: 10) {
                        Text("No schedules yet. Start with one of these, then change the days and hours to fit.")
                            .foregroundStyle(.secondary)
                            .multilineTextAlignment(.center)
                        HStack {
                            Button("Add “Work hours”") { store.schedules.append(Self.fresh(.workHours)) }
                                .help(Help.addWorkHours)
                            Button("Add “Overnight”") { store.schedules.append(Self.fresh(.overnight)) }
                                .help(Help.addOvernight)
                        }
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 12)
                }
                ForEach($store.schedules) { $schedule in
                    AutomationRow(
                        name: schedule.name, summary: schedule.summary, isEnabled: $schedule.isEnabled,
                        switchHelp: Help.scheduleSwitch, editHelp: Help.editSchedule, removeHelp: Help.removeSchedule,
                        edit: { editing = schedule }, remove: { removing = schedule }
                    )
                }
                Button("Add Schedule…") { editing = Self.fresh(.workHours, name: "New Schedule") }
                    .help(Help.addSchedule)
            } header: {
                Text("Schedules")
            } footer: {
                Text(Help.scheduleSkip)
                    .foregroundStyle(.secondary)
            }
            .disabled(ManagedSettings.isForced(["schedules"]))
        }
        .formStyle(.grouped)
        .frame(height: 500)
        .confirmationDialog(
            "Remove “\(removing?.name ?? "")”?",
            isPresented: Binding(get: { removing != nil }, set: { if !$0 { removing = nil } }),
            titleVisibility: .visible
        ) {
            Button("Remove Schedule", role: .destructive) {
                store.schedules.removeAll { $0.id == removing?.id }
                removing = nil
            }
        } message: {
            Text("If it's running a session right now, that session ends.")
        }
        .sheet(item: $editing) { schedule in
            ScheduleEditorView(schedule: schedule) { saved in
                if let index = store.schedules.firstIndex(where: { $0.id == saved.id }) {
                    store.schedules[index] = saved
                } else {
                    store.schedules.append(saved)
                }
            }
        }
    }

    /// A copy of a preset with its own id, so adding it twice gives two schedules.
    private static func fresh(_ preset: AwakeSchedule, name: String? = nil) -> AwakeSchedule {
        var schedule = preset
        schedule.id = UUID()
        if let name { schedule.name = name }
        return schedule
    }
}
