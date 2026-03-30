import Foundation

/// Mirrors the Kotlin TimerState data class.
/// All timing is derived from endAtEpochMs — no stored "remaining" field.
struct TimerState {
    var status: String           // "idle", "running", "paused", "finished"
    var presetId: String?
    var durationSeconds: Int
    var startedAtEpochMs: Int64?
    var endAtEpochMs: Int64?
    var pausedAtEpochMs: Int64?
    var accumulatedPausedMs: Int64
    var label: String?

    func remainingSeconds() -> Int {
        let now = Int64(Date().timeIntervalSince1970 * 1000)
        switch status {
        case "running":
            let remaining = (endAtEpochMs ?? 0) - now
            return max(0, Int(remaining / 1000))
        case "paused":
            let remaining = (endAtEpochMs ?? 0) - (pausedAtEpochMs ?? 0)
            return max(0, Int(remaining / 1000))
        case "finished":
            return 0
        default:
            return durationSeconds
        }
    }

    func toDict() -> [String: Any?] {
        return [
            "status": status,
            "presetId": presetId,
            "durationSeconds": durationSeconds,
            "remainingSeconds": remainingSeconds(),
            "endAtEpochMs": endAtEpochMs,
            "pausedAtEpochMs": pausedAtEpochMs,
            "accumulatedPausedMs": accumulatedPausedMs,
            "label": label
        ]
    }
}

/// UserDefaults persistence for TimerState.
class TimerStateStore {
    static let shared = TimerStateStore()

    private let defaults = UserDefaults.standard
    private let prefix = "timer_"

    private var key(_ name: String) -> String { "\(prefix)\(name)" }

    func save(_ state: TimerState) {
        defaults.set(state.status, forKey: key("status"))
        defaults.set(state.presetId, forKey: key("presetId"))
        defaults.set(state.durationSeconds, forKey: key("durationSeconds"))
        defaults.set(state.startedAtEpochMs ?? 0, forKey: key("startedAtEpochMs"))
        defaults.set(state.endAtEpochMs ?? 0, forKey: key("endAtEpochMs"))
        defaults.set(state.pausedAtEpochMs ?? 0, forKey: key("pausedAtEpochMs"))
        defaults.set(state.accumulatedPausedMs, forKey: key("accumulatedPausedMs"))
        defaults.set(state.label, forKey: key("label"))
        defaults.synchronize()
    }

    func load() -> TimerState? {
        guard let status = defaults.string(forKey: key("status")) else { return nil }

        let startedAt = defaults.object(forKey: key("startedAtEpochMs")) as? Int64
        let endAt = defaults.object(forKey: key("endAtEpochMs")) as? Int64
        let pausedAt = defaults.object(forKey: key("pausedAtEpochMs")) as? Int64

        return TimerState(
            status: status,
            presetId: defaults.string(forKey: key("presetId")),
            durationSeconds: defaults.integer(forKey: key("durationSeconds")),
            startedAtEpochMs: (startedAt ?? 0) > 0 ? startedAt : nil,
            endAtEpochMs: (endAt ?? 0) > 0 ? endAt : nil,
            pausedAtEpochMs: (pausedAt ?? 0) > 0 ? pausedAt : nil,
            accumulatedPausedMs: defaults.object(forKey: key("accumulatedPausedMs")) as? Int64 ?? 0,
            label: defaults.string(forKey: key("label"))
        )
    }

    func clear() {
        let keys = ["status", "presetId", "durationSeconds", "startedAtEpochMs",
                     "endAtEpochMs", "pausedAtEpochMs", "accumulatedPausedMs", "label"]
        for k in keys {
            defaults.removeObject(forKey: key(k))
        }
        defaults.synchronize()
    }
}
