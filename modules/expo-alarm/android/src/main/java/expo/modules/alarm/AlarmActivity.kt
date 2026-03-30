package expo.modules.alarm

import android.app.Activity
import android.app.KeyguardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.WindowManager

/**
 * Transparent proxy Activity that wakes/unlocks the screen, then
 * deep-links into the React Native solve UI via Expo Router.
 *
 * Launched by:
 *   - Full-screen intent (lock screen)
 *   - Notification content tap
 *   - "Solve Puzzle" action button
 *   - Fallback startActivity from AlarmForegroundService
 */
class AlarmActivity : Activity() {
    private val TAG = "AlarmActivity"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setupLockScreenFlags()
        handleAlarmIntent(intent)
    }

    override fun onNewIntent(intent: Intent?) {
        super.onNewIntent(intent)
        setIntent(intent)
        intent?.let { handleAlarmIntent(it) }
    }

    private fun setupLockScreenFlags() {
        // API 27+ methods
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        }

        window.addFlags(
            WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON or
            WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON or
            WindowManager.LayoutParams.FLAG_ALLOW_LOCK_WHILE_SCREEN_ON
        )

        // Dismiss keyguard so the user can interact immediately
        @Suppress("DEPRECATION")
        window.addFlags(WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD)

        // Also request keyguard dismiss via KeyguardManager (API 26+)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val km = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
            km.requestDismissKeyguard(this, null)
        }
    }

    private fun handleAlarmIntent(intent: Intent) {
        val alarmId = intent.getStringExtra(AlarmConstants.EXTRA_ALARM_ID)
        val source = intent.getStringExtra("source") ?: "unknown"
        Log.i(TAG, "AlarmActivity launched — alarmId=$alarmId, source=$source")

        // Deep link into Expo Router's alarm solve UI
        val deepLinkUri = Uri.parse("appnudge://alarm?id=$alarmId")
        val rnIntent = Intent(Intent.ACTION_VIEW, deepLinkUri).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            setPackage(packageName)
        }

        try {
            startActivity(rnIntent)
            Log.i(TAG, "Dispatched deep link to RN: $deepLinkUri")
        } catch (e: Exception) {
            Log.e(TAG, "Failed to launch RN Activity", e)
        }

        // Finish proxy — RN MainActivity takes over
        finish()
    }
}
