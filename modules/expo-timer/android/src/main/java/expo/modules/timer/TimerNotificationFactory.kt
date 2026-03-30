package expo.modules.timer

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.SystemClock
import android.widget.RemoteViews
import androidx.core.app.NotificationCompat

/**
 * Stateless utility that builds Notification objects for each timer state.
 */
object TimerNotificationFactory {

    fun ensureChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            if (manager.getNotificationChannel(TimerConstants.NOTIF_CHANNEL_TIMER) == null) {
                val channel = NotificationChannel(
                    TimerConstants.NOTIF_CHANNEL_TIMER,
                    "Timer",
                    NotificationManager.IMPORTANCE_LOW // low = no sound/vibrate for ongoing updates
                ).apply {
                    description = "Countdown timer notifications"
                    setShowBadge(false)
                }
                manager.createNotificationChannel(channel)
            }
        }
    }

    fun buildRunning(context: Context, state: TimerState): Notification {
        ensureChannel(context)

        val endAtEpochMs = state.endAtEpochMs ?: System.currentTimeMillis()
        // Chronometer works with SystemClock.elapsedRealtime() base
        // Convert wall-clock endAt to elapsedRealtime base
        val elapsedEnd = SystemClock.elapsedRealtime() + (endAtEpochMs - System.currentTimeMillis())

        return NotificationCompat.Builder(context, TimerConstants.NOTIF_CHANNEL_TIMER)
            .setSmallIcon(android.R.drawable.ic_media_play)
            .setContentTitle(state.label ?: "Timer")
            .setUsesChronometer(true)
            .setChronometerCountDown(true)
            .setWhen(endAtEpochMs)
            .setShowWhen(true)
            .setOngoing(true)
            .setContentIntent(buildContentIntent(context))
            .addAction(buildPauseAction(context))
            .addAction(buildResetAction(context))
            .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .build()
    }

    fun buildPaused(context: Context, state: TimerState): Notification {
        ensureChannel(context)
        val remaining = state.remainingSeconds()
        val mins = remaining / 60
        val secs = remaining % 60

        return NotificationCompat.Builder(context, TimerConstants.NOTIF_CHANNEL_TIMER)
            .setSmallIcon(android.R.drawable.ic_media_pause)
            .setContentTitle(state.label ?: "Timer")
            .setContentText("Paused — ${"%02d:%02d".format(mins, secs)} remaining")
            .setOngoing(true)
            .setContentIntent(buildContentIntent(context))
            .addAction(buildResumeAction(context))
            .addAction(buildResetAction(context))
            .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .build()
    }

    fun buildFinished(context: Context, state: TimerState): Notification {
        ensureChannel(context)

        return NotificationCompat.Builder(context, TimerConstants.NOTIF_CHANNEL_TIMER)
            .setSmallIcon(android.R.drawable.ic_dialog_alert)
            .setContentTitle(state.label ?: "Timer")
            .setContentText("Timer Done!")
            .setOngoing(true)
            .setContentIntent(buildContentIntent(context))
            .addAction(buildResetAction(context))
            .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .build()
    }

    // ── PendingIntent builders ──

    private fun buildContentIntent(context: Context): PendingIntent {
        // Deep link into the app's timer screen
        val intent = Intent(Intent.ACTION_VIEW).apply {
            data = android.net.Uri.parse("appnudge://timer")
            setPackage(context.packageName)
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        return PendingIntent.getActivity(
            context, TimerConstants.RC_NOTIF_TAP, intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }

    private fun buildPauseAction(context: Context): NotificationCompat.Action {
        val intent = Intent(context, TimerActionReceiver::class.java).apply {
            action = TimerConstants.ACTION_TIMER_PAUSE
        }
        val pi = PendingIntent.getBroadcast(
            context, TimerConstants.RC_PAUSE, intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        return NotificationCompat.Action.Builder(0, "Pause", pi).build()
    }

    private fun buildResumeAction(context: Context): NotificationCompat.Action {
        val intent = Intent(context, TimerActionReceiver::class.java).apply {
            action = TimerConstants.ACTION_TIMER_RESUME
        }
        val pi = PendingIntent.getBroadcast(
            context, TimerConstants.RC_RESUME, intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        return NotificationCompat.Action.Builder(0, "Resume", pi).build()
    }

    private fun buildResetAction(context: Context): NotificationCompat.Action {
        val intent = Intent(context, TimerActionReceiver::class.java).apply {
            action = TimerConstants.ACTION_TIMER_RESET
        }
        val pi = PendingIntent.getBroadcast(
            context, TimerConstants.RC_RESET, intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        return NotificationCompat.Action.Builder(0, "Reset", pi).build()
    }
}
