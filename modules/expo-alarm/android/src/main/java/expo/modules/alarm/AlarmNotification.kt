package expo.modules.alarm

import android.content.Context

/**
 * Centralized notification building:
 *   - ensureChannel() — create/update the alarm notification channel
 *   - buildRinging()  — full-screen intent notification for active alarm
 *
 * Keeps notification construction out of ForegroundService to stay clean.
 */
object AlarmNotification {

    // TODO: fun ensureChannel(context: Context)
    //   → create NotificationChannel: IMPORTANCE_HIGH, bypass DND, no sound (audio handled by MediaPlayer)

    // TODO: fun buildRinging(context: Context, alarmId: String, label: String, snoozeAllowed: Boolean): Notification
    //   → full-screen intent → AlarmActivity
    //   → action buttons: Solve, Snooze (if allowed)
    //   → heads-up, ongoing, CATEGORY_ALARM, VISIBILITY_PUBLIC
}
