package expo.modules.alarm

import android.content.Context
import android.os.PowerManager
import android.util.Log

object WakeLockHolder {
    private const val TAG = "WakeLockHolder"
    private var wakeLock: PowerManager.WakeLock? = null

    fun acquire(context: Context) {
        if (wakeLock?.isHeld == true) {
            Log.w(TAG, "WakeLock is already held.")
            return
        }

        val powerManager = context.getSystemService(Context.POWER_SERVICE) as PowerManager
        wakeLock = powerManager.newWakeLock(
            PowerManager.PARTIAL_WAKE_LOCK,
            AlarmConstants.WAKELOCK_TAG
        ).apply {
            setReferenceCounted(false)
            acquire(AlarmConstants.WAKELOCK_TIMEOUT)
        }
        Log.i(TAG, "WakeLock acquired")
    }

    fun release() {
        if (wakeLock?.isHeld == true) {
            try {
                wakeLock?.release()
                Log.i(TAG, "WakeLock released")
            } catch (e: Exception) {
                Log.e(TAG, "Failed to release WakeLock", e)
            }
        }
        wakeLock = null
    }
}
