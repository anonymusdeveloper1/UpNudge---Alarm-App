package expo.modules.alarm

import android.util.Log
import expo.modules.kotlin.modules.Module

/**
 * Singleton object to securely pass events from independent background components 
 * (like Services and BroadcastReceivers) up to the active React Native JS Thread.
 *
 * If the React Native app is killed, `module` will be null and events will be ignored,
 * which is expected because the app will pull state using `getCurrentRingingAlarm()` 
 * when it eventually cold-starts.
 */
object AlarmEventEmitter {
    private const val TAG = "AlarmEventEmitter"
    var module: Module? = null

    fun emit(eventName: String, params: Map<String, Any?>) {
        val currentModule = module
        if (currentModule != null) {
            try {
                currentModule.sendEvent(eventName, params)
                Log.i(TAG, "Emitted event $eventName to JS: $params")
            } catch (e: Exception) {
                Log.e(TAG, "Failed to emit event $eventName", e)
            }
        } else {
            Log.w(TAG, "Cannot emit event $eventName — JS module not initialized (app in background/killed)")
        }
    }
}
