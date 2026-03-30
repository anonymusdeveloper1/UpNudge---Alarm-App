package expo.modules.alarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import androidx.core.content.ContextCompat

class AlarmReceiver : BroadcastReceiver() {
    private val TAG = "AlarmReceiver"

    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action
        val alarmId = intent.getStringExtra(AlarmConstants.EXTRA_ALARM_ID)

        Log.i(TAG, "AlarmReceiver fired. Action: $action, AlarmId: $alarmId")

        if (action != AlarmConstants.ACTION_FIRE || alarmId == null) {
            Log.w(TAG, "Invalid action or missing alarmId in intent")
            return
        }

        // 1. Acquire WakeLock to keep CPU awake while service starts
        WakeLockHolder.acquire(context)

        // 2. Start Foreground Service
        val serviceIntent = Intent(context, AlarmForegroundService::class.java).apply {
            this.action = AlarmConstants.ACTION_START_RING
            putExtra(AlarmConstants.EXTRA_ALARM_ID, alarmId)
        }
        
        Log.i(TAG, "Starting AlarmForegroundService")
        ContextCompat.startForegroundService(context, serviceIntent)
    }
}
