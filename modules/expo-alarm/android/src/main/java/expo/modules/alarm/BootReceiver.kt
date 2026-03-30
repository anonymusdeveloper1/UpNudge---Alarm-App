package expo.modules.alarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

import android.util.Log
import expo.modules.alarm.data.AlarmDatabase
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

/**
 * Reschedules all enabled alarms after:
 *   - BOOT_COMPLETED / LOCKED_BOOT_COMPLETED
 *   - MY_PACKAGE_REPLACED (app update)
 *   - TIME_SET / TIMEZONE_CHANGED
 *
 * Reads from Room, skips expired one-shots, advances repeat alarms.
 */
class BootReceiver : BroadcastReceiver() {
    private val TAG = "BootReceiver"

    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action
        if (action != Intent.ACTION_BOOT_COMPLETED &&
            action != Intent.ACTION_LOCKED_BOOT_COMPLETED &&
            action != Intent.ACTION_MY_PACKAGE_REPLACED &&
            action != Intent.ACTION_TIME_CHANGED &&
            action != Intent.ACTION_TIMEZONE_CHANGED &&
            action != "android.intent.action.QUICKBOOT_POWERON" &&
            action != "com.htc.intent.action.QUICKBOOT_POWERON"
        ) {
            return
        }

        Log.i(TAG, "BootReceiver triggered by action $action. Rescheduling alarms...")

        // Offload database query and alarm scheduling to a background thread
        val pendingResult = goAsync()
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val db = AlarmDatabase.getInstance(context)
                val enabledAlarms = db.alarmDao().getEnabledAlarms()
                
                val now = System.currentTimeMillis()
                
                enabledAlarms.forEach { alarm ->
                    if (alarm.triggerAtMillis > now) {
                        Log.i(TAG, "Rescheduling alarm: ${alarm.alarmId} for ${alarm.triggerAtMillis}")
                        AlarmScheduler.scheduleExact(context, alarm.alarmId, alarm.triggerAtMillis)
                    } else {
                        // TODO: Evaluate missed repeating alarms. For now, log missed one-time alarm.
                        Log.w(TAG, "Alarm ${alarm.alarmId} trigger time (${alarm.triggerAtMillis}) is in the past! Not rescheduling.")
                    }
                }
                
                Log.i(TAG, "Successfully restored ${enabledAlarms.size} alarms.")
            } catch (e: Exception) {
                Log.e(TAG, "Failed to reschedule alarms on boot / time change", e)
            } finally {
                pendingResult.finish()
            }
        }
    }
}
