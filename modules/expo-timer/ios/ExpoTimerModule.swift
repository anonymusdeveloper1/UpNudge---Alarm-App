import ExpoModulesCore
import Foundation
import UIKit

/// iOS implementation of the Timer native module.
/// Exposes the same API surface as the Android Kotlin module.
/// Uses UserDefaults for persistence, local notifications for background alerts,
/// and in-app AVAudioPlayer for foreground sound.
public class ExpoTimerModule: Module {

    private var tickTimer: Timer?
    private var currentState: TimerState?

    public func definition() -> ModuleDefinition {
        Name("ExpoTimer")

        Events(
            "timerStarted",
            "timerPaused",
            "timerResumed",
            "timerReset",
            "timerFinished",
            "timerTick",
            "timerStateRestored"
        )

        OnCreate {
            TimerEventEmitter.shared.module = self
            self.restoreStateIfNeeded()

            // Listen for app foreground to check if timer finished while backgrounded
            NotificationCenter.default.addObserver(
                forName: UIApplication.willEnterForegroundNotification,
                object: nil,
                queue: .main
            ) { [weak self] _ in
                self?.checkIfFinishedWhileBackgrounded()
            }
        }

        OnDestroy {
            TimerEventEmitter.shared.module = nil
            self.stopTickLoop()
        }

        // ── Start a new timer ──
        Function("startTimer") { (presetId: String, durationSeconds: Int, label: String?) in
            self.handleStart(presetId: presetId, durationSeconds: durationSeconds, label: label)
        }

        // ── Pause the running timer ──
        Function("pauseTimer") {
            self.handlePause()
        }

        // ── Resume a paused timer ──
        Function("resumeTimer") {
            self.handleResume()
        }

        // ── Reset (stop everything, return to idle) ──
        Function("resetTimer") {
            self.handleReset()
        }

        // ── Get the current timer state synchronously ──
        Function("getTimerState") { () -> [String: Any?] in
            let state = self.currentState ?? TimerStateStore.shared.load()
            return state?.toDict() ?? [
                "status": "idle",
                "presetId": nil,
                "durationSeconds": 0,
                "remainingSeconds": 0,
                "endAtEpochMs": nil,
                "pausedAtEpochMs": nil,
                "accumulatedPausedMs": 0,
                "label": nil
            ]
        }

        // ── Check if a timer is currently active ──
        Function("isTimerActive") { () -> Bool in
            let state = self.currentState ?? TimerStateStore.shared.load()
            let status = state?.status ?? "idle"
            return status == "running" || status == "paused" || status == "finished"
        }
    }

    // MARK: - Action Handlers

    private func handleStart(presetId: String, durationSeconds: Int, label: String?) {
        let now = Int64(Date().timeIntervalSince1970 * 1000)
        let endAt = now + Int64(durationSeconds) * 1000

        let state = TimerState(
            status: "running",
            presetId: presetId,
            durationSeconds: durationSeconds,
            startedAtEpochMs: now,
            endAtEpochMs: endAt,
            pausedAtEpochMs: nil,
            accumulatedPausedMs: 0,
            label: label
        )

        currentState = state
        TimerStateStore.shared.save(state)

        // Schedule local notification for when timer finishes
        TimerNotificationManager.shared.scheduleFinishNotification(endAtEpochMs: endAt, label: label)

        startTickLoop()

        TimerEventEmitter.shared.emit("timerStarted", params: [
            "presetId": presetId,
            "durationSeconds": durationSeconds,
            "endAtEpochMs": endAt
        ])
        print("[ExpoTimerModule] Timer started: \(durationSeconds)s, ends at \(endAt)")
    }

    private func handlePause() {
        guard var state = currentState, state.status == "running" else { return }

        let now = Int64(Date().timeIntervalSince1970 * 1000)
        state.status = "paused"
        state.pausedAtEpochMs = now

        currentState = state
        TimerStateStore.shared.save(state)

        // Cancel the scheduled finish notification
        TimerNotificationManager.shared.cancelAllNotifications()
        stopTickLoop()

        TimerEventEmitter.shared.emit("timerPaused", params: [
            "remainingSeconds": state.remainingSeconds(),
            "pausedAtEpochMs": now
        ])
        print("[ExpoTimerModule] Timer paused. Remaining: \(state.remainingSeconds())s")
    }

    private func handleResume() {
        guard var state = currentState, state.status == "paused" else { return }

        let now = Int64(Date().timeIntervalSince1970 * 1000)
        let pauseDelta = now - (state.pausedAtEpochMs ?? now)
        let newEndAt = (state.endAtEpochMs ?? now) + pauseDelta
        let newAccumulated = state.accumulatedPausedMs + pauseDelta

        state.status = "running"
        state.endAtEpochMs = newEndAt
        state.pausedAtEpochMs = nil
        state.accumulatedPausedMs = newAccumulated

        currentState = state
        TimerStateStore.shared.save(state)

        // Re-schedule finish notification
        TimerNotificationManager.shared.scheduleFinishNotification(endAtEpochMs: newEndAt, label: state.label)
        startTickLoop()

        TimerEventEmitter.shared.emit("timerResumed", params: [
            "endAtEpochMs": newEndAt,
            "accumulatedPausedMs": newAccumulated
        ])
        print("[ExpoTimerModule] Timer resumed. New endAt: \(newEndAt)")
    }

    private func handleReset() {
        print("[ExpoTimerModule] Timer reset")

        TimerNotificationManager.shared.stopInAppSound()
        TimerNotificationManager.shared.cancelAllNotifications()
        stopTickLoop()

        currentState = nil
        TimerStateStore.shared.clear()

        TimerEventEmitter.shared.emit("timerReset")
    }

    private func handleFinished() {
        guard var state = currentState else { return }
        print("[ExpoTimerModule] Timer finished!")

        state.status = "finished"
        currentState = state
        TimerStateStore.shared.save(state)

        stopTickLoop()

        // If app is in foreground, play sound + haptics
        if UIApplication.shared.applicationState == .active {
            TimerNotificationManager.shared.startInAppSound()
            TimerNotificationManager.shared.triggerHaptic()
        }

        TimerEventEmitter.shared.emit("timerFinished", params: [
            "presetId": state.presetId as Any,
            "durationSeconds": state.durationSeconds
        ])
    }

    // MARK: - Tick Loop (cosmetic — only while app is foregrounded)

    private func startTickLoop() {
        stopTickLoop()
        tickTimer = Timer.scheduledTimer(withTimeInterval: 1.0, repeats: true) { [weak self] _ in
            guard let self = self, let state = self.currentState else { return }
            if state.status == "running" {
                let remaining = state.remainingSeconds()
                if remaining <= 0 {
                    self.handleFinished()
                } else {
                    TimerEventEmitter.shared.emit("timerTick", params: [
                        "remainingSeconds": remaining
                    ])
                }
            }
        }
    }

    private func stopTickLoop() {
        tickTimer?.invalidate()
        tickTimer = nil
    }

    // MARK: - Restore & Background Check

    private func restoreStateIfNeeded() {
        guard let state = TimerStateStore.shared.load(), state.status != "idle" else { return }
        print("[ExpoTimerModule] Restoring state: \(state.status)")

        currentState = state

        if state.status == "running" {
            let now = Int64(Date().timeIntervalSince1970 * 1000)
            if (state.endAtEpochMs ?? 0) <= now {
                handleFinished()
            } else {
                startTickLoop()
            }
        }

        TimerEventEmitter.shared.emit("timerStateRestored", params: state.toDict())
    }

    private func checkIfFinishedWhileBackgrounded() {
        guard let state = currentState ?? TimerStateStore.shared.load() else { return }
        if state.status == "running" {
            let now = Int64(Date().timeIntervalSince1970 * 1000)
            if (state.endAtEpochMs ?? 0) <= now {
                handleFinished()
            } else {
                // Still running, restart tick loop
                currentState = state
                startTickLoop()
            }
        } else if state.status == "finished" {
            // App came to foreground while finished — play sound
            currentState = state
            TimerNotificationManager.shared.startInAppSound()
            TimerNotificationManager.shared.triggerHaptic()
        }
    }
}
