import Foundation
import os

/// Accepts XPC connections from the Midnight Oil app only, and releases a
/// connection's hold on sleep the moment it goes away (quit, crash, or kill).
final class HelperService: NSObject, NSXPCListenerDelegate, @unchecked Sendable {
    private static let logger = Logger(subsystem: "app.midnightoil.MidnightOil.Helper", category: "Service")
    private let sleep: SleepController
    private let binary = StaleBinaryCheck()

    init(sleep: SleepController) {
        self.sleep = sleep
    }

    func listener(_ listener: NSXPCListener, shouldAcceptNewConnection connection: NSXPCConnection) -> Bool {
        if binary.isStale {
            // An update replaced this binary. Exit so launchd starts the new helper;
            // the app retries, and the marker file restores sleep if it was left off.
            Self.logger.notice("Helper binary was replaced by an update; exiting so launchd restarts it")
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { exit(0) }
            return false
        }
        connection.setCodeSigningRequirement(HelperConstants.clientRequirement)
        connection.exportedInterface = NSXPCInterface(with: HelperProtocol.self)

        let holder = ObjectIdentifier(connection)
        connection.exportedObject = ConnectionHandler(holder: holder, sleep: sleep)
        let release: @Sendable () -> Void = { [sleep] in
            _ = sleep.setSleepDisabled(false, for: holder)
        }
        connection.invalidationHandler = release
        connection.interruptionHandler = release
        connection.resume()
        return true
    }
}

private final class ConnectionHandler: NSObject, HelperProtocol, @unchecked Sendable {
    private let holder: ObjectIdentifier
    private let sleep: SleepController

    init(holder: ObjectIdentifier, sleep: SleepController) {
        self.holder = holder
        self.sleep = sleep
    }

    func setSleepDisabled(_ disabled: Bool, reply: @escaping @Sendable (Bool) -> Void) {
        reply(sleep.setSleepDisabled(disabled, for: holder))
    }
}
