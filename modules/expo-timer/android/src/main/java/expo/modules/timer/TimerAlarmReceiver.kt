package expo.modules.timer

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import androidx.core.content.ContextCompat

/**
 * Fires when AlarmManager triggers at endAtEpochMs.
 * Sends ACTION_TIMER_FINISHED to TimerForegroundService.
 */
class TimerAlarmReceiver : BroadcastReceiver() {
    private val TAG = "TimerAlarmReceiver"

    override fun onReceive(context: Context, intent: Intent) {
        Log.i(TAG, "Timer alarm triggered — sending FINISHED to service")
        val serviceIntent = Intent(context, TimerForegroundService::class.java).apply {
            action = TimerConstants.ACTION_TIMER_FINISHED
        }
        ContextCompat.startForegroundService(context, serviceIntent)
    }
}
