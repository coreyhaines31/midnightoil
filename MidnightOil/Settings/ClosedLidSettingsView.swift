import ServiceManagement
import SwiftUI

struct ClosedLidSettingsView: View {
    let helper: HelperClient

    @State private var status: HelperClient.Status = .notInstalled
    @State private var isRemoving = false
    @AppStorage(Preferences.Key.staysAwakeWithLidClosed) private var staysAwakeWithLidClosed = false
    @AppStorage(Preferences.Key.soundsLidAlarm) private var soundsLidAlarm = true
    @AppStorage(Preferences.Key.locksOnLidClose) private var locksOnLidClose = true
    @AppStorage(Preferences.Key.pausesLidModeWhenHot) private var pausesLidModeWhenHot = true

    var body: some View {
        Form {
            PaneIntro(intro: Help.Pane.closedLid)
            ManagedNotice(keys: [
                Preferences.Key.staysAwakeWithLidClosed,
                Preferences.Key.soundsLidAlarm,
                Preferences.Key.locksOnLidClose,
                Preferences.Key.pausesLidModeWhenHot
            ])

            Section {
                LabeledContent {
                    if isRemoving {
                        HStack {
                            ProgressView().controlSize(.small)
                            Text("Removing helper…")
                        }
                        .accessibilityElement(children: .combine)
                    } else {
                        helperControls
                    }
                } label: {
                    InfoLabel("Closed-lid helper", info: Help.helper)
                }
            } footer: {
                Text(Help.lidDisplayNote)
                    .foregroundStyle(.secondary)
            }

            Section {
                InfoRow(
                    title: "Stay awake with the lid closed by default",
                    info: Help.lidDefault,
                    isDisabled: status != .installed
                ) {
                    Toggle("Stay awake with the lid closed by default", isOn: $staysAwakeWithLidClosed)
                        .toggleStyle(.switch)
                        .managed(Preferences.Key.staysAwakeWithLidClosed)
                }
                Toggle(isOn: $soundsLidAlarm) {
                    InfoLabel("Sound an alarm if the lid closes on battery", info: Help.lidAlarm)
                }
                .help(Help.lidAlarm)
                .managed(Preferences.Key.soundsLidAlarm)
                Toggle(isOn: $locksOnLidClose) {
                    InfoLabel("Lock the screen when the lid closes", info: Help.lidLock)
                }
                .help(Help.lidLock)
                .managed(Preferences.Key.locksOnLidClose)
                Toggle(isOn: $pausesLidModeWhenHot) {
                    InfoLabel("Let the Mac sleep if it gets hot with the lid closed", info: Help.lidHeat)
                }
                .help(Help.lidHeat)
                .managed(Preferences.Key.pausesLidModeWhenHot)
            }
        }
        .formStyle(.grouped)
        .task {
            // Approval happens in System Settings, so keep the status fresh while visible.
            while !Task.isCancelled {
                status = helper.status
                try? await Task.sleep(for: .seconds(2))
            }
        }
    }

    @ViewBuilder private var helperControls: some View {
        switch status {
        case .installed:
            HStack {
                Label("Installed", systemImage: "checkmark.circle.fill")
                    .foregroundStyle(.green)
                Button("Remove") {
                    isRemoving = true
                    Task {
                        await helper.uninstall()
                        status = helper.status
                        isRemoving = false
                    }
                }
                .help(Help.removeHelper)
            }
        case .needsApproval:
            Button("Approve in System Settings…") {
                SMAppService.openSystemSettingsLoginItems()
            }
            .help(Help.approveHelper)
        case .notInstalled:
            Button("Install…") {
                helper.install()
                status = helper.status
            }
            .help(Help.installHelper)
        }
    }
}
