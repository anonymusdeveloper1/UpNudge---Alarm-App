package expo.modules.alarm

import android.app.PendingIntent
import android.os.Build

/**
 * Single source of truth for all alarm system constants.
 * Every component references this file — no magic strings elsewhere.
 */
object AlarmConstants {

    // ── Intent actions ───────────────────────────────────────────────────────
    const val ACTION_FIRE   = "expo.modules.alarm.ACTION_FIRE"
    const val ACTION_SNOOZE = "expo.modules.alarm.ACTION_SNOOZE"
    const val ACTION_SHOW   = "expo.modules.alarm.ACTION_SHOW"
    const val ACTION_START_RING = "expo.modules.alarm.ACTION_START_RING"
    const val ACTION_STOP_RING  = "expo.modules.alarm.ACTION_STOP_RING"

    // ── Intent extras ────────────────────────────────────────────────────────
    const val EXTRA_ALARM_ID = "alarm_id"

    // ── Notification ─────────────────────────────────────────────────────────
    const val CHANNEL_ID   = "upnudge_alarm_channel"
    const val NOTIF_ID_BASE = 7000

    // ── WakeLock ─────────────────────────────────────────────────────────────
    const val WAKELOCK_TAG     = "UpNudge:AlarmWakeLock"
    const val WAKELOCK_TIMEOUT = 60_000L  // 60 seconds — covers receiver→service handoff

    // ── Snooze ───────────────────────────────────────────────────────────────
    const val SNOOZE_DURATION_MS = 5 * 1000L  // 5 seconds for test

    // ── JS event names ───────────────────────────────────────────────────────
    const val EVENT_FIRED   = "onAlarmFired"
    const val EVENT_SNOOZED = "onAlarmSnoozed"
    const val EVENT_SOLVED  = "onAlarmSolved"

    // ── PendingIntent flags ──────────────────────────────────────────────────

    val PI_FLAGS_MUTABLE: Int
        get() = PendingIntent.FLAG_UPDATE_CURRENT or
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) PendingIntent.FLAG_MUTABLE else 0

    val PI_FLAGS_IMMUTABLE: Int
        get() = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE

    val PI_FLAGS_NO_CREATE: Int
        get() = PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE

    // ── Request-code offsets (one per PendingIntent type per alarm) ────────────
    const val RC_OFFSET_CONTENT    = 0   // Tapping the notification body
    const val RC_OFFSET_SOLVE      = 1   // "Solve Puzzle" action button
    const val RC_OFFSET_FULLSCREEN = 2   // Full-screen intent (lock screen)
    const val RC_OFFSET_SNOOZE     = 3   // "Snooze" action button

    // ── Deterministic IDs from alarmId string ────────────────────────────────

    /** Stable notification ID per alarm. */
    fun notifId(alarmId: String): Int = NOTIF_ID_BASE + (alarmId.hashCode() and 0xFFFF)

    /** Stable PendingIntent request code per alarm + offset. */
    fun requestCode(alarmId: String, offset: Int = 0): Int =
        (alarmId.hashCode() and 0x7FFFFFFF) + offset
}
