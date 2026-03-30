import ExpoModulesCore

/// Singleton that forwards events from background components to the active JS thread.
/// If the RN app is killed, module will be nil and events are silently dropped.
class TimerEventEmitter {
    static let shared = TimerEventEmitter()
    weak var module: Module?

    func emit(_ eventName: String, params: [String: Any?] = [:]) {
        guard let module = module else {
            print("[TimerEventEmitter] Cannot emit \(eventName) — module not initialized")
            return
        }
        do {
            module.sendEvent(eventName, params)
            print("[TimerEventEmitter] Emitted \(eventName)")
        } catch {
            print("[TimerEventEmitter] Failed to emit \(eventName): \(error)")
        }
    }
}
