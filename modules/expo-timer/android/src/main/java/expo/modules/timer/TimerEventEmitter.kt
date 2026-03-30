package expo.modules.timer

import android.util.Log
import expo.modules.kotlin.modules.Module

/**
 * Singleton that forwards events from background components (Service, BroadcastReceivers)
 * to the active React Native JS thread.
 *
 * If the RN app is killed, `module` will be null and events are dropped silently.
 * The JS layer will pull the correct state via getTimerState() on next cold-start.
 */
object TimerEventEmitter {
    private const val TAG = "TimerEventEmitter"
    var module: Module? = null

    fun emit(eventName: String, params: Map<String, Any?> = emptyMap()) {
        val currentModule = module
        if (currentModule != null) {
            try {
                currentModule.sendEvent(eventName, params)
                Log.i(TAG, "Emitted $eventName: $params")
            } catch (e: Exception) {
                Log.e(TAG, "Failed to emit $eventName", e)
            }
        } else {
            Log.w(TAG, "Cannot emit $eventName — JS module not initialized")
        }
    }
}
