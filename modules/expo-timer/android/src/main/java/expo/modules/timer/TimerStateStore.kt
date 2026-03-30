package expo.modules.timer

import android.app.AlarmManager
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.util.Log

/**
 * Synchronous persistence layer for timer state.
 * Uses SharedPreferences with commit() for crash-safety.
 */
object TimerStateStore {
    private const val TAG = "TimerStateStore"

    private const val KEY_STATUS              = "timer_status"
    private const val KEY_PRESET_ID           = "timer_presetId"
    private const val KEY_DURATION_SEC        = "timer_durationSeconds"
    private const val KEY_STARTED_AT          = "timer_startedAtEpochMs"
    private const val KEY_END_AT              = "timer_endAtEpochMs"
    private const val KEY_PAUSED_AT           = "timer_pausedAtEpochMs"
    private const val KEY_ACCUMULATED_PAUSED  = "timer_accumulatedPausedMs"
    private const val KEY_LABEL               = "timer_label"

    private fun prefs(context: Context): SharedPreferences {
        return context.getSharedPreferences(TimerConstants.PREFS_NAME, Context.MODE_PRIVATE)
    }

    fun save(context: Context, state: TimerState) {
        val editor = prefs(context).edit()
        editor.putString(KEY_STATUS, state.status)
        editor.putString(KEY_PRESET_ID, state.presetId)
        editor.putInt(KEY_DURATION_SEC, state.durationSeconds)
        editor.putLong(KEY_STARTED_AT, state.startedAtEpochMs ?: 0L)
        editor.putLong(KEY_END_AT, state.endAtEpochMs ?: 0L)
        editor.putLong(KEY_PAUSED_AT, state.pausedAtEpochMs ?: 0L)
        editor.putLong(KEY_ACCUMULATED_PAUSED, state.accumulatedPausedMs)
        editor.putString(KEY_LABEL, state.label)
        editor.commit() // sync write for crash safety
        Log.i(TAG, "Saved state: status=${state.status}, endAt=${state.endAtEpochMs}")
    }

    fun load(context: Context): TimerState? {
        val p = prefs(context)
        val status = p.getString(KEY_STATUS, null) ?: return null

        return TimerState(
            status = status,
            presetId = p.getString(KEY_PRESET_ID, null),
            durationSeconds = p.getInt(KEY_DURATION_SEC, 0),
            startedAtEpochMs = p.getLong(KEY_STARTED_AT, 0L).takeIf { it > 0 },
            endAtEpochMs = p.getLong(KEY_END_AT, 0L).takeIf { it > 0 },
            pausedAtEpochMs = p.getLong(KEY_PAUSED_AT, 0L).takeIf { it > 0 },
            accumulatedPausedMs = p.getLong(KEY_ACCUMULATED_PAUSED, 0L),
            label = p.getString(KEY_LABEL, null)
        )
    }

    fun clear(context: Context) {
        prefs(context).edit().clear().commit()
        Log.i(TAG, "Cleared timer state")
    }

    /**
     * Centralized reset cleanup — safe to call from anywhere (Receiver, Module, Service).
     * 1. Clears SharedPreferences (persistence first)
     * 2. Cancels AlarmManager alarm
     * 3. Cancels notification
     * 4. Nulls the in-memory companion state
     * Idempotent — safe to call multiple times.
     */
    fun resetAll(context: Context) {
        // 1. Persistence first
        clear(context)

        // 2. Cancel AlarmManager
        try {
            val am = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            val intent = Intent(context, TimerAlarmReceiver::class.java)
            val pi = PendingIntent.getBroadcast(
                context, TimerConstants.RC_ALARM, intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            am.cancel(pi)
            Log.i(TAG, "AlarmManager cancelled")
        } catch (e: Exception) {
            Log.w(TAG, "Error cancelling alarm", e)
        }

        // 3. Cancel notification
        try {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            nm.cancel(TimerConstants.NOTIF_ID_TIMER)
            Log.i(TAG, "Notification cancelled")
        } catch (e: Exception) {
            Log.w(TAG, "Error cancelling notification", e)
        }

        // 4. Null the in-memory state
        TimerForegroundService.currentState = null

        Log.i(TAG, "resetAll complete")
    }
}

/**
 * In-memory representation of the Timer state.
 */
data class TimerState(
    val status: String,  // "idle", "running", "paused", "finished"
    val presetId: String?,
    val durationSeconds: Int,
    val startedAtEpochMs: Long? = null,
    val endAtEpochMs: Long? = null,
    val pausedAtEpochMs: Long? = null,
    val accumulatedPausedMs: Long = 0L,
    val label: String? = null
) {
    /**
     * Derives the remaining seconds from the current wall clock.
     */
    fun remainingSeconds(): Int {
        return when (status) {
            "running" -> {
                val remaining = (endAtEpochMs ?: 0L) - System.currentTimeMillis()
                maxOf(0, (remaining / 1000).toInt())
            }
            "paused" -> {
                val remaining = (endAtEpochMs ?: 0L) - (pausedAtEpochMs ?: 0L)
                maxOf(0, (remaining / 1000).toInt())
            }
            "finished" -> 0
            else -> durationSeconds // idle → full duration
        }
    }

    fun toMap(): Map<String, Any?> {
        return mapOf(
            "status" to status,
            "presetId" to presetId,
            "durationSeconds" to durationSeconds,
            "remainingSeconds" to remainingSeconds(),
            "endAtEpochMs" to endAtEpochMs,
            "pausedAtEpochMs" to pausedAtEpochMs,
            "accumulatedPausedMs" to accumulatedPausedMs,
            "label" to label
        )
    }
}
