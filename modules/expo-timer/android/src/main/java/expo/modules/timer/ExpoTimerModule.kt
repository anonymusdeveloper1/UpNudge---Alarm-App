package expo.modules.timer

import android.content.Intent
import android.util.Log
import androidx.core.content.ContextCompat
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ExpoTimerModule : Module() {
    private val TAG = "ExpoTimerModule"

    private val context get() = appContext.reactContext ?: throw IllegalStateException("React context not available")

    override fun definition() = ModuleDefinition {
        Name("ExpoTimer")

        Events(
            TimerConstants.EVENT_STARTED,
            TimerConstants.EVENT_PAUSED,
            TimerConstants.EVENT_RESUMED,
            TimerConstants.EVENT_RESET,
            TimerConstants.EVENT_FINISHED,
            TimerConstants.EVENT_TICK,
            TimerConstants.EVENT_STATE_RESTORED
        )

        OnCreate {
            TimerEventEmitter.module = this@ExpoTimerModule
            // On module init, check if there's persisted state and emit it to JS
            restoreStateIfNeeded()
        }

        OnDestroy {
            TimerEventEmitter.module = null
        }

        // ── Start a new timer ──
        Function("startTimer") { presetId: String, durationSeconds: Int, label: String? ->
            Log.i(TAG, "startTimer($presetId, ${durationSeconds}s, $label)")
            val intent = Intent(context, TimerForegroundService::class.java).apply {
                action = TimerConstants.ACTION_TIMER_START
                putExtra(TimerConstants.EXTRA_PRESET_ID, presetId)
                putExtra(TimerConstants.EXTRA_DURATION_SEC, durationSeconds)
                label?.let { putExtra(TimerConstants.EXTRA_LABEL, it) }
            }
            ContextCompat.startForegroundService(context, intent)
        }

        // ── Pause the running timer ──
        Function("pauseTimer") {
            sendServiceAction(TimerConstants.ACTION_TIMER_PAUSE)
        }

        // ── Resume a paused timer ──
        Function("resumeTimer") {
            sendServiceAction(TimerConstants.ACTION_TIMER_RESUME)
        }

        // ── Reset (stop everything, return to idle) ──
        // Does NOT use startForegroundService — direct cleanup to avoid FGS crash
        Function("resetTimer") {
            Log.i(TAG, "resetTimer — clearing state directly")

            // 1. Centralized cleanup: persistence + alarm + notification + in-memory
            TimerStateStore.resetAll(context)

            // 2. Stop the service if running (safe no-op if already stopped)
            try {
                context.stopService(Intent(context, TimerForegroundService::class.java))
            } catch (e: Exception) {
                Log.w(TAG, "Error stopping service during reset", e)
            }

            // 3. Emit event to JS (module is alive since this is called from JS)
            TimerEventEmitter.emit(TimerConstants.EVENT_RESET)
        }

        // ── Get the current timer state synchronously ──
        Function("getTimerState") {
            val state = TimerForegroundService.currentState
                ?: TimerStateStore.load(context)
            state?.toMap() ?: mapOf(
                "status" to "idle",
                "presetId" to null,
                "durationSeconds" to 0,
                "remainingSeconds" to 0,
                "endAtEpochMs" to null,
                "pausedAtEpochMs" to null,
                "accumulatedPausedMs" to 0,
                "label" to null
            )
        }

        // ── Check if a timer is currently active (not idle) ──
        Function("isTimerActive") {
            val state = TimerForegroundService.currentState
                ?: TimerStateStore.load(context)
            val status = state?.status ?: "idle"
            status == "running" || status == "paused" || status == "finished"
        }
    }

    private fun sendServiceAction(action: String) {
        Log.i(TAG, "Sending action: $action")
        val intent = Intent(context, TimerForegroundService::class.java).apply {
            this.action = action
        }
        ContextCompat.startForegroundService(context, intent)
    }

    private fun restoreStateIfNeeded() {
        try {
            val state = TimerStateStore.load(context) ?: run {
                Log.i(TAG, "restoreStateIfNeeded — no persisted state, skipping")
                return
            }
            if (state.status == "idle") return

            Log.i(TAG, "Restoring persisted timer state: ${state.status}")

            // If the timer was running or paused but the service is dead, restart it
            if (TimerForegroundService.currentState == null) {
                val intent = Intent(context, TimerForegroundService::class.java)
                // null action triggers handleRestore()
                ContextCompat.startForegroundService(context, intent)
            }

            // Emit the restored state to JS
            TimerEventEmitter.emit(TimerConstants.EVENT_STATE_RESTORED, state.toMap())
        } catch (e: Exception) {
            Log.e(TAG, "Error restoring timer state", e)
        }
    }
}
