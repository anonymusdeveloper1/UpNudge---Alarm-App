package expo.modules.timer

import android.app.AlarmManager
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.util.Log
import androidx.core.app.NotificationCompat

class TimerForegroundService : Service() {
    private val TAG = "TimerForegroundService"

    private var mediaPlayer: MediaPlayer? = null
    private val tickHandler = Handler(Looper.getMainLooper())
    private var tickRunnable: Runnable? = null

    companion object {
        var currentState: TimerState? = null
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val action = intent?.action
        Log.i(TAG, "onStartCommand: action=$action")

        when (action) {
            TimerConstants.ACTION_TIMER_START    -> handleStart(intent)
            TimerConstants.ACTION_TIMER_PAUSE    -> handlePause()
            TimerConstants.ACTION_TIMER_RESUME   -> handleResume()
            TimerConstants.ACTION_TIMER_RESET    -> handleReset()
            TimerConstants.ACTION_TIMER_FINISHED -> handleFinished()
            null -> {
                // Service restarted by OS after process death (START_STICKY with null intent)
                handleRestore()
            }
        }

        // Don't restart the service after reset — it's supposed to be dead
        return if (action == TimerConstants.ACTION_TIMER_RESET) START_NOT_STICKY else START_STICKY
    }

    // ────────────────────────────────────────────────────
    // Action Handlers
    // ────────────────────────────────────────────────────

    private fun handleStart(intent: Intent?) {
        val presetId = intent?.getStringExtra(TimerConstants.EXTRA_PRESET_ID) ?: return
        val durationSec = intent.getIntExtra(TimerConstants.EXTRA_DURATION_SEC, 0)
        val label = intent.getStringExtra(TimerConstants.EXTRA_LABEL)
        if (durationSec <= 0) return

        val now = System.currentTimeMillis()
        val state = TimerState(
            status = "running",
            presetId = presetId,
            durationSeconds = durationSec,
            startedAtEpochMs = now,
            endAtEpochMs = now + durationSec * 1000L,
            accumulatedPausedMs = 0L,
            label = label
        )

        currentState = state
        TimerStateStore.save(this, state)
        startForeground(TimerConstants.NOTIF_ID_TIMER, TimerNotificationFactory.buildRunning(this, state))
        scheduleAlarm(state.endAtEpochMs!!)
        startTickLoop()

        TimerEventEmitter.emit(TimerConstants.EVENT_STARTED, mapOf(
            "presetId" to presetId,
            "durationSeconds" to durationSec,
            "endAtEpochMs" to state.endAtEpochMs
        ))
        Log.i(TAG, "Timer started: ${durationSec}s, ends at ${state.endAtEpochMs}")
    }

    private fun handlePause() {
        val state = currentState ?: return
        if (state.status != "running") return

        val now = System.currentTimeMillis()
        val newState = state.copy(
            status = "paused",
            pausedAtEpochMs = now
        )

        currentState = newState
        TimerStateStore.save(this, newState)
        cancelAlarm()
        stopTickLoop()
        updateNotification(TimerNotificationFactory.buildPaused(this, newState))

        TimerEventEmitter.emit(TimerConstants.EVENT_PAUSED, mapOf(
            "remainingSeconds" to newState.remainingSeconds(),
            "pausedAtEpochMs" to now
        ))
        Log.i(TAG, "Timer paused. Remaining: ${newState.remainingSeconds()}s")
    }

    private fun handleResume() {
        val state = currentState ?: return
        if (state.status != "paused") return

        val now = System.currentTimeMillis()
        val pauseDelta = now - (state.pausedAtEpochMs ?: now)
        val newEndAt = (state.endAtEpochMs ?: now) + pauseDelta
        val newAccumulated = state.accumulatedPausedMs + pauseDelta

        val newState = state.copy(
            status = "running",
            endAtEpochMs = newEndAt,
            pausedAtEpochMs = null,
            accumulatedPausedMs = newAccumulated
        )

        currentState = newState
        TimerStateStore.save(this, newState)
        scheduleAlarm(newEndAt)
        startTickLoop()
        updateNotification(TimerNotificationFactory.buildRunning(this, newState))

        TimerEventEmitter.emit(TimerConstants.EVENT_RESUMED, mapOf(
            "endAtEpochMs" to newEndAt,
            "accumulatedPausedMs" to newAccumulated
        ))
        Log.i(TAG, "Timer resumed. New endAt: $newEndAt")
    }

    private fun handleReset() {
        Log.i(TAG, "Timer reset")

        // Idempotency: if already idle, just ensure we stop cleanly
        // Satisfy FGS contract: must call startForeground before stopSelf
        // even if we are about to remove it immediately
        try {
            val notif = TimerNotificationFactory.buildPaused(this,
                currentState ?: TimerState(status = "idle", presetId = null, durationSeconds = 0))
            startForeground(TimerConstants.NOTIF_ID_TIMER, notif)
        } catch (e: Exception) {
            Log.w(TAG, "Could not satisfy FGS contract", e)
        }

        stopAudio()
        cancelVibration()
        stopTickLoop()

        // Centralized cleanup: persistence + alarm + notification + in-memory
        TimerStateStore.resetAll(this)

        TimerEventEmitter.emit(TimerConstants.EVENT_RESET)

        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    private fun handleFinished() {
        val state = currentState ?: return
        Log.i(TAG, "Timer finished!")

        val newState = state.copy(status = "finished")
        currentState = newState
        TimerStateStore.save(this, newState)

        stopTickLoop()
        startAudio()
        startVibration()
        updateNotification(TimerNotificationFactory.buildFinished(this, newState))

        TimerEventEmitter.emit(TimerConstants.EVENT_FINISHED, mapOf(
            "presetId" to newState.presetId,
            "durationSeconds" to newState.durationSeconds
        ))
    }

    private fun handleRestore() {
        val state = TimerStateStore.load(this)
        if (state == null) {
            Log.i(TAG, "No persisted state to restore, stopping.")
            stopSelf()
            return
        }

        Log.i(TAG, "Restoring state: status=${state.status}")

        when (state.status) {
            "running" -> {
                val now = System.currentTimeMillis()
                if ((state.endAtEpochMs ?: 0L) <= now) {
                    // Timer has elapsed while process was dead
                    currentState = state.copy(status = "finished")
                    TimerStateStore.save(this, currentState!!)
                    startForeground(TimerConstants.NOTIF_ID_TIMER, TimerNotificationFactory.buildFinished(this, currentState!!))
                    startAudio()
                    startVibration()
                    TimerEventEmitter.emit(TimerConstants.EVENT_FINISHED, mapOf(
                        "presetId" to state.presetId,
                        "durationSeconds" to state.durationSeconds
                    ))
                } else {
                    currentState = state
                    startForeground(TimerConstants.NOTIF_ID_TIMER, TimerNotificationFactory.buildRunning(this, state))
                    scheduleAlarm(state.endAtEpochMs!!)
                    startTickLoop()
                }
            }
            "paused" -> {
                currentState = state
                startForeground(TimerConstants.NOTIF_ID_TIMER, TimerNotificationFactory.buildPaused(this, state))
            }
            "finished" -> {
                currentState = state
                startForeground(TimerConstants.NOTIF_ID_TIMER, TimerNotificationFactory.buildFinished(this, state))
                startAudio()
                startVibration()
            }
            else -> {
                // idle: shouldn't be running as a service
                TimerStateStore.clear(this)
                stopSelf()
            }
        }

        TimerEventEmitter.emit(TimerConstants.EVENT_STATE_RESTORED, currentState?.toMap() ?: emptyMap())
    }

    // ────────────────────────────────────────────────────
    // AlarmManager
    // ────────────────────────────────────────────────────

    private fun scheduleAlarm(triggerAtMs: Long) {
        val am = getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(this, TimerAlarmReceiver::class.java)
        val pi = PendingIntent.getBroadcast(
            this, TimerConstants.RC_ALARM, intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !am.canScheduleExactAlarms()) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pi)
                Log.w(TAG, "Exact alarms not allowed; using inexact fallback")
            } else {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pi)
            }
        } catch (e: SecurityException) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pi)
            Log.w(TAG, "SecurityException scheduling exact alarm, used inexact fallback", e)
        }
        Log.i(TAG, "Alarm scheduled at $triggerAtMs")
    }

    private fun cancelAlarm() {
        val am = getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(this, TimerAlarmReceiver::class.java)
        val pi = PendingIntent.getBroadcast(
            this, TimerConstants.RC_ALARM, intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        am.cancel(pi)
        Log.i(TAG, "Alarm cancelled")
    }

    // ────────────────────────────────────────────────────
    // Tick Loop (cosmetic — only while app is foregrounded)
    // ────────────────────────────────────────────────────

    private fun startTickLoop() {
        stopTickLoop()
        tickRunnable = object : Runnable {
            override fun run() {
                val state = currentState
                if (state?.status == "running") {
                    val remaining = state.remainingSeconds()
                    TimerEventEmitter.emit(TimerConstants.EVENT_TICK, mapOf(
                        "remainingSeconds" to remaining
                    ))
                    tickHandler.postDelayed(this, 1000)
                }
            }
        }
        tickHandler.post(tickRunnable!!)
    }

    private fun stopTickLoop() {
        tickRunnable?.let { tickHandler.removeCallbacks(it) }
        tickRunnable = null
    }

    // ────────────────────────────────────────────────────
    // Audio & Vibration
    // ────────────────────────────────────────────────────

    private fun startAudio() {
        stopAudio()
        try {
            val soundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
                ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
            mediaPlayer = MediaPlayer().apply {
                setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build()
                )
                setDataSource(this@TimerForegroundService, soundUri)
                isLooping = true
                prepare()
                start()
            }
            Log.i(TAG, "Audio started")
        } catch (e: Exception) {
            Log.e(TAG, "Failed to start audio", e)
        }
    }

    private fun stopAudio() {
        mediaPlayer?.let {
            try {
                if (it.isPlaying) it.stop()
                it.release()
            } catch (e: Exception) {
                Log.e(TAG, "Error stopping audio", e)
            }
        }
        mediaPlayer = null
    }

    private fun startVibration() {
        val pattern = longArrayOf(0, 500, 500) // vibrate 500ms, pause 500ms, repeat
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val vm = getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
            vm.defaultVibrator.vibrate(VibrationEffect.createWaveform(pattern, 0))
        } else {
            @Suppress("DEPRECATION")
            val v = getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            v.vibrate(VibrationEffect.createWaveform(pattern, 0))
        }
    }

    private fun cancelVibration() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val vm = getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
            vm.defaultVibrator.cancel()
        } else {
            @Suppress("DEPRECATION")
            val v = getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            v.cancel()
        }
    }

    // ────────────────────────────────────────────────────
    // Notification update helper
    // ────────────────────────────────────────────────────

    private fun updateNotification(notification: android.app.Notification) {
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.notify(TimerConstants.NOTIF_ID_TIMER, notification)
    }

    override fun onDestroy() {
        super.onDestroy()
        stopAudio()
        cancelVibration()
        stopTickLoop()
        Log.i(TAG, "Service destroyed")
    }
}
