package expo.modules.alarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import androidx.core.content.ContextCompat

/**
 * Handles action buttons tapped from the Heads-Up Notification.
 * Runs on the main thread, should be very fast.
 */
class ActionReceiver : BroadcastReceiver() {
    private val TAG = "ActionReceiver"

    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action
        val alarmId = intent.getStringExtra(AlarmConstants.EXTRA_ALARM_ID)

        Log.i(TAG, "ActionReceiver fired. Action: $action, AlarmId: $alarmId")

        if (alarmId == null) {
            Log.e(TAG, "Missing alarmId in ActionReceiver")
            return
        }

        when (action) {
            AlarmConstants.ACTION_SNOOZE -> handleSnooze(context, alarmId)
            else -> Log.w(TAG, "Unknown action: $action")
        }
    }

    private fun handleSnooze(context: Context, alarmId: String) {
        Log.i(TAG, "Handling SNOOZE for $alarmId")

        // 1. Stop the current ringing service
        stopRinging(context, alarmId)

        // 2. Reschedule the alarm for snooze duration
        val snoozeTriggerMs = System.currentTimeMillis() + AlarmConstants.SNOOZE_DURATION_MS
        AlarmScheduler.scheduleExact(context, alarmId, snoozeTriggerMs)
        Log.i(TAG, "Snoozed $alarmId until $snoozeTriggerMs")

        AlarmEventEmitter.emit(AlarmConstants.EVENT_SNOOZED, mapOf(
            "alarmId" to alarmId,
            "nextTriggerAtMillis" to snoozeTriggerMs
        ))
    }

    private fun stopRinging(context: Context, alarmId: String) {
        val serviceIntent = Intent(context, AlarmForegroundService::class.java).apply {
            action = AlarmConstants.ACTION_STOP_RING
            putExtra(AlarmConstants.EXTRA_ALARM_ID, alarmId)
        }
        ContextCompat.startForegroundService(context, serviceIntent)
    }
}
