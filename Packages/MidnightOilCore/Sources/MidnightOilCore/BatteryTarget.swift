public struct BatteryTarget: Equatable, Sendable {
    public let percent: Int
    public let isChargingTarget: Bool

    public init?(percent: Int, currentPercent: Int) {
        guard (1...100).contains(percent), (0...100).contains(currentPercent), percent != currentPercent else {
            return nil
        }
        self.percent = percent
        isChargingTarget = percent > currentPercent
    }

    public var summary: String {
        isChargingTarget ? "Until battery charges to \(percent)%" : "Until battery falls to \(percent)%"
    }

    public var menuTitle: String {
        isChargingTarget ? "Charges to \(percent)%" : "Falls to \(percent)%"
    }

    public func isReached(power: PowerState) -> Bool {
        guard let level = power.batteryPercent else { return false }
        return isChargingTarget ? level >= percent : level <= percent
    }
}
