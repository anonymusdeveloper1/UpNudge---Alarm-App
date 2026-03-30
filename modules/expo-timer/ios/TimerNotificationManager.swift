import Foundation
import UserNotifications
import AVFoundation
import UIKit

/// Manages local notifications and in-app audio/haptics for the timer system.
class TimerNotificationManager: NSObject, UNUserNotificationCenterDelegate {
    static let shared = TimerNotificationManager()

    private var audioPlayer: AVAudioPlayer?
    private let categoryId = "TIMER_CATEGORY"
    private let finishActionId = "TIMER_RESET"
    private let finishNotifId = "timer_finished"

    override init() {
        super.init()
        setupCategory()
    }

    // MARK: - Setup

    private func setupCategory() {
        let resetAction = UNNotificationAction(
            identifier: finishActionId,
            title: "Reset",
            options: [.destructive]
        )
        let category = UNNotificationCategory(
            identifier: categoryId,
            actions: [resetAction],
            intentIdentifiers: [],
            options: []
        )
        UNUserNotificationCenter.current().setNotificationCategories([category])
    }

    func requestPermissions(completion: @escaping (Bool) -> Void) {
        UNUserNotificationCenter.current().requestAuthorization(
            options: [.alert, .sound, .badge, .timeSensitive]
        ) { granted, error in
            if let error = error {
                print("[TimerNotification] Permission error: \(error)")
            }
            completion(granted)
        }
    }

    // MARK: - Schedule Finish Notification

    /// Schedules a local notification at the exact endAtEpochMs to alert the user.
    func scheduleFinishNotification(endAtEpochMs: Int64, label: String?) {
        cancelAllNotifications()

        let endDate = Date(timeIntervalSince1970: Double(endAtEpochMs) / 1000.0)
        let triggerInterval = endDate.timeIntervalSinceNow
        guard triggerInterval > 0 else { return }

        // Primary finish notification
        let content = UNMutableNotificationContent()
        content.title = label ?? "Timer"
        content.body = "Timer Done!"
        content.sound = .defaultCritical
        content.categoryIdentifier = categoryId
        content.interruptionLevel = .timeSensitive

        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: triggerInterval, repeats: false)
        let request = UNNotificationRequest(identifier: finishNotifId, content: content, trigger: trigger)

        UNUserNotificationCenter.current().add(request) { error in
            if let error = error {
                print("[TimerNotification] Failed to schedule: \(error)")
            } else {
                print("[TimerNotification] Scheduled finish at \(endDate)")
            }
        }

        // Follow-up reminders at +30s, +60s, +90s
        for (i, offset) in [30.0, 60.0, 90.0].enumerated() {
            let reminderInterval = triggerInterval + offset
            guard reminderInterval > 0 else { continue }

            let rc = UNMutableNotificationContent()
            rc.title = label ?? "Timer"
            rc.body = "Timer still waiting! Tap to dismiss."
            rc.sound = .default
            rc.categoryIdentifier = categoryId
            rc.interruptionLevel = .timeSensitive

            let rt = UNTimeIntervalNotificationTrigger(timeInterval: reminderInterval, repeats: false)
            let rr = UNNotificationRequest(identifier: "\(finishNotifId)_reminder_\(i)", content: rc, trigger: rt)
            UNUserNotificationCenter.current().add(rr, withCompletionHandler: nil)
        }
    }

    /// Cancels all pending timer notifications.
    func cancelAllNotifications() {
        let ids = [finishNotifId, "\(finishNotifId)_reminder_0", "\(finishNotifId)_reminder_1", "\(finishNotifId)_reminder_2"]
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: ids)
        UNUserNotificationCenter.current().removeDeliveredNotifications(withIdentifiers: ids)
    }

    // MARK: - In-App Audio (only when foregrounded)

    func startInAppSound() {
        stopInAppSound()
        // Use the default alarm sound
        guard let url = Bundle.main.url(forResource: "timer_done", withExtension: "caf")
              ?? Bundle.main.url(forResource: "timer_done", withExtension: "mp3") else {
            // Fallback to system sound
            AudioServicesPlayAlertSound(SystemSoundID(1005)) // system alarm
            return
        }
        do {
            try AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.duckOthers])
            try AVAudioSession.sharedInstance().setActive(true)
            audioPlayer = try AVAudioPlayer(contentsOf: url)
            audioPlayer?.numberOfLoops = -1 // loop forever
            audioPlayer?.play()
        } catch {
            print("[TimerNotification] Failed to play audio: \(error)")
        }
    }

    func stopInAppSound() {
        audioPlayer?.stop()
        audioPlayer = nil
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    }

    // MARK: - Haptics

    func triggerHaptic() {
        let generator = UINotificationFeedbackGenerator()
        generator.notificationOccurred(.warning)
    }

    // MARK: - UNUserNotificationCenterDelegate

    /// Called when user taps a notification action (e.g., "Reset") while app is foregrounded or backgrounded
    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse,
        withCompletionHandler completionHandler: @escaping () -> Void
    ) {
        if response.actionIdentifier == finishActionId {
            // User tapped Reset on the notification
            TimerEventEmitter.shared.emit("timerReset")
            TimerStateStore.shared.clear()
            stopInAppSound()
            cancelAllNotifications()
        }
        completionHandler()
    }
}
