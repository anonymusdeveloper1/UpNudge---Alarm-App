package expo.modules.alarm

import android.app.KeyguardManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.AudioManager
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.IBinder
import android.util.Log
import androidx.core.app.NotificationCompat

class AlarmForegroundService : Service() {
    private val TAG = "AlarmForegroundService"
    private var mediaPlayer: MediaPlayer? = null

    companion object {
        var isRinging: Boolean = false
        var currentAlarmId: String? = null
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val action = intent?.action
        val alarmId = intent?.getStringExtra(AlarmConstants.EXTRA_ALARM_ID)
        
        Log.i(TAG, "onStartCommand: action=$action, alarmId=$alarmId")

        when (action) {
            AlarmConstants.ACTION_START_RING -> handleStartRing(alarmId)
            AlarmConstants.ACTION_STOP_RING -> handleStopRing()
        }

        return START_STICKY
    }

    private fun handleStartRing(alarmId: String?) {
        if (alarmId == null) return
        
        isRinging = true
        currentAlarmId = alarmId
        Log.i(TAG, "handleStartRing: Ringing activated for $alarmId")

        // 1. Post notification as foreground immediately
        startForeground(AlarmConstants.NOTIF_ID_BASE, buildNotification(alarmId))
        
        // Safe to release wakelock now that service is running in foreground
        WakeLockHolder.release()

        // 2. If device is locked, also launch AlarmActivity as a fallback
        //    (some OEMs don't reliably trigger full-screen intents)
        try {
            val km = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
            if (km.isKeyguardLocked) {
                Log.i(TAG, "Device is locked — launching AlarmActivity as fallback")
                val activityIntent = Intent(this, AlarmActivity::class.java).apply {
                    action = AlarmConstants.ACTION_SHOW
                    putExtra(AlarmConstants.EXTRA_ALARM_ID, alarmId)
                    putExtra("source", "service_fallback")
                    addFlags(
                        Intent.FLAG_ACTIVITY_NEW_TASK or
                        Intent.FLAG_ACTIVITY_CLEAR_TOP or
                        Intent.FLAG_ACTIVITY_SINGLE_TOP
                    )
                }
                startActivity(activityIntent)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to launch AlarmActivity fallback", e)
        }
        
        // 3. Start audio
        startAudio(null) // TODO: pass sound URI when we pull from DB

        // 4. Notify JS that alarm has started
        AlarmEventEmitter.emit(AlarmConstants.EVENT_FIRED, mapOf("alarmId" to alarmId))
    }

    private fun handleStopRing() {
        Log.i(TAG, "handleStopRing: Stopping ring")
        stopAudio()
        isRinging = false
        currentAlarmId = null
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    private fun startAudio(soundUriString: String?) {
        try {
            val soundUri = soundUriString?.let { Uri.parse(it) } 
                ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
                ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)

            Log.i(TAG, "startAudio: using URI = $soundUri")

            mediaPlayer = MediaPlayer().apply {
                setDataSource(this@AlarmForegroundService, soundUri)
                setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build()
                )
                isLooping = true
                prepare()
                start()
            }
            Log.i(TAG, "startAudio: MediaPlayer started looping")
        } catch (e: Exception) {
            Log.e(TAG, "Failed to play audio", e)
        }
    }

    private fun stopAudio() {
        try {
            mediaPlayer?.let {
                if (it.isPlaying) it.stop()
                it.release()
                Log.i(TAG, "stopAudio: MediaPlayer stopped and released")
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to stop audio", e)
        } finally {
            mediaPlayer = null
        }
    }

    private fun buildNotification(alarmId: String): Notification {
        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                AlarmConstants.CHANNEL_ID,
                "UpNudge Alarms",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                setSound(null, null)
                enableVibration(true)
            }
            notificationManager.createNotificationChannel(channel)
        }

        // ── Helper: build an Intent that opens AlarmActivity (solve screen) ──
        fun alarmActivityIntent(source: String): Intent =
            Intent(this, AlarmActivity::class.java).apply {
                action = AlarmConstants.ACTION_SHOW
                putExtra(AlarmConstants.EXTRA_ALARM_ID, alarmId)
                putExtra("source", source)
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }

        // 1. Content tap → opens AlarmActivity (does NOT stop sound)
        val contentPendingIntent = android.app.PendingIntent.getActivity(
            this,
            AlarmConstants.requestCode(alarmId, AlarmConstants.RC_OFFSET_CONTENT),
            alarmActivityIntent("notification"),
            AlarmConstants.PI_FLAGS_IMMUTABLE
        )

        // 2. "Solve Puzzle" action → opens AlarmActivity (does NOT stop sound)
        val solvePendingIntent = android.app.PendingIntent.getActivity(
            this,
            AlarmConstants.requestCode(alarmId, AlarmConstants.RC_OFFSET_SOLVE),
            alarmActivityIntent("solve_action"),
            AlarmConstants.PI_FLAGS_IMMUTABLE
        )

        // 3. "Snooze" action → broadcast to ActionReceiver (stops sound + reschedules)
        val snoozeIntent = Intent(this, ActionReceiver::class.java).apply {
            action = AlarmConstants.ACTION_SNOOZE
            putExtra(AlarmConstants.EXTRA_ALARM_ID, alarmId)
        }
        val snoozePendingIntent = android.app.PendingIntent.getBroadcast(
            this,
            AlarmConstants.requestCode(alarmId, AlarmConstants.RC_OFFSET_SNOOZE),
            snoozeIntent,
            AlarmConstants.PI_FLAGS_IMMUTABLE
        )

        // 4. Full-screen intent → AlarmActivity (lock-screen bypass)
        val fullScreenPendingIntent = android.app.PendingIntent.getActivity(
            this,
            AlarmConstants.requestCode(alarmId, AlarmConstants.RC_OFFSET_FULLSCREEN),
            alarmActivityIntent("fullscreen"),
            AlarmConstants.PI_FLAGS_IMMUTABLE
        )

        return NotificationCompat.Builder(this, AlarmConstants.CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle("UpNudge Alarm Ringing!")
            .setContentText("Alarm $alarmId is firing.")
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setAutoCancel(false)
            .setContentIntent(contentPendingIntent)
            .setFullScreenIntent(fullScreenPendingIntent, true)
            .addAction(android.R.drawable.ic_media_pause, "Snooze", snoozePendingIntent)
            .addAction(android.R.drawable.ic_menu_edit, "Solve Puzzle", solvePendingIntent)
            .build()
    }

    override fun onDestroy() {
        super.onDestroy()
        Log.i(TAG, "onDestroy")
        stopAudio()
        WakeLockHolder.release()
        isRinging = false
        currentAlarmId = null
    }
}
