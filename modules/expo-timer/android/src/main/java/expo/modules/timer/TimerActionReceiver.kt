package expo.modules.timer

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import androidx.core.content.ContextCompat

/**
 * Handles notification action button taps (Pause, Resume, Reset).
 * - Pause and Resume: forwarded to TimerForegroundService via startForegroundService.
 * - Reset: handled DIRECTLY in the receiver (no startForegroundService) to avoid
 *   ForegroundServiceDidNotStartInTimeException. Uses TimerStateStore.resetAll()
 *   for centralized cleanup, then stops the service.
 */
class TimerActionReceiver : BroadcastReceiver() {
    private val TAG = "TimerActionReceiver"

    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action
        Log.i(TAG, "Received action: $action")

        when (action) {
            TimerConstants.ACTION_TIMER_PAUSE,
            TimerConstants.ACTION_TIMER_RESUME -> {
                // These need the service alive — use startForegroundService
                val serviceIntent = Intent(context, TimerForegroundService::class.java).apply {
                    this.action = action
                }
                ContextCompat.startForegroundService(context, serviceIntent)
            }
            TimerConstants.ACTION_TIMER_RESET -> {
                // Reset handled directly — no startForegroundService needed
                Log.i(TAG, "Reset handled directly in receiver")

                // 1. Centralized cleanup: persistence + alarm + notification + in-memory
                TimerStateStore.resetAll(context)

                // 2. Stop the service if it's running (safe no-op if already stopped)
                try {
                    context.stopService(Intent(context, TimerForegroundService::class.java))
                    Log.i(TAG, "Service stop requested")
                } catch (e: Exception) {
                    Log.w(TAG, "Error stopping service", e)
                }

                // 3. Try to emit event to JS (will be silently dropped if app is dead)
                TimerEventEmitter.emit(TimerConstants.EVENT_RESET)
            }
            else -> Log.w(TAG, "Unknown action: $action")
        }
    }
}
