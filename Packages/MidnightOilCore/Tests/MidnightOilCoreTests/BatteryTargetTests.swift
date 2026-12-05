import Foundation
@testable import MidnightOilCore
import Testing

struct BatteryTargetTests {
    @Test func stopsAtOrBelowADischargeTarget() throws {
        let target = try #require(BatteryTarget(percent: 20, currentPercent: 70))
        #expect(!target.isChargingTarget)
        #expect(!target.isReached(power: PowerState(batteryPercent: 21, isOnBattery: true)))
        #expect(target.isReached(power: PowerState(batteryPercent: 20, isOnBattery: true)))
        #expect(target.isReached(power: PowerState(batteryPercent: 18, isOnBattery: true)))
    }

    @Test func stopsAtOrAboveAChargingTarget() throws {
        let target = try #require(BatteryTarget(percent: 80, currentPercent: 30))
        #expect(target.isChargingTarget)
        #expect(!target.isReached(power: PowerState(batteryPercent: 79, isOnBattery: false)))
        #expect(target.isReached(power: PowerState(batteryPercent: 80, isOnBattery: false)))
        #expect(target.isReached(power: PowerState(batteryPercent: 82, isOnBattery: false)))
    }

    @Test func directionStaysFixedWhenPowerChanges() throws {
        let charging = try #require(BatteryTarget(percent: 80, currentPercent: 50))
        #expect(!charging.isReached(power: PowerState(batteryPercent: 40, isOnBattery: true)))
        let falling = try #require(BatteryTarget(percent: 20, currentPercent: 50))
        #expect(!falling.isReached(power: PowerState(batteryPercent: 70, isOnBattery: false)))
        #expect(falling.isReached(power: PowerState(batteryPercent: 20, isOnBattery: false)))
    }

    @Test func missingBatteryDoesNotEndTheSession() throws {
        let target = try #require(BatteryTarget(percent: 20, currentPercent: 50))
        #expect(!target.isReached(power: PowerState(batteryPercent: nil, isOnBattery: false)))
    }

    @Test func rejectsInvalidOrAlreadyReachedTargets() {
        #expect(BatteryTarget(percent: 0, currentPercent: 50) == nil)
        #expect(BatteryTarget(percent: 101, currentPercent: 50) == nil)
        #expect(BatteryTarget(percent: 50, currentPercent: 50) == nil)
        #expect(BatteryTarget(percent: 50, currentPercent: -1) == nil)
        #expect(BatteryTarget(percent: 50, currentPercent: 101) == nil)
        #expect(BatteryTarget(percent: 100, currentPercent: 0)?.isChargingTarget == true)
    }

    @Test func batterySessionsHaveNoTimeLimitOrExtension() throws {
        let target = try #require(BatteryTarget(percent: 20, currentPercent: 50))
        let session = Session(start: .now, end: .battery(target), allowsDisplaySleep: true)
        #expect(session.endDate == nil)
        #expect(session.remaining(at: .now) == nil)
        #expect(!session.isFinished(at: .distantFuture))
        #expect(session.extended(by: 600) == session)
        #expect(SessionGauge.pick(for: session, endsWithScheduleWindow: false, hasPolicyCutoff: false) == .reels)
        #expect(SessionGauge.pick(for: session, endsWithScheduleWindow: false, hasPolicyCutoff: true) == .countdown)
    }

    @Test func chargingTargetsStillAllowLowBatteryProtection() throws {
        let target = try #require(BatteryTarget(percent: 80, currentPercent: 50))
        let power = PowerState(batteryPercent: 19, isOnBattery: true)
        #expect(!target.isReached(power: power))
        #expect(BatteryGuard.shouldEndSession(power: power, floorPercent: 20))
    }
}
