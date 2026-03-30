package expo.modules.timer

object TimerConstants {
    // ── Intent Actions ──
    const val ACTION_TIMER_START    = "expo.modules.timer.ACTION_START"
    const val ACTION_TIMER_PAUSE    = "expo.modules.timer.ACTION_PAUSE"
    const val ACTION_TIMER_RESUME   = "expo.modules.timer.ACTION_RESUME"
    const val ACTION_TIMER_RESET    = "expo.modules.timer.ACTION_RESET"
    const val ACTION_TIMER_FINISHED = "expo.modules.timer.ACTION_FINISHED"

    // ── Intent Extras ──
    const val EXTRA_PRESET_ID    = "presetId"
    const val EXTRA_DURATION_SEC = "durationSeconds"
    const val EXTRA_LABEL        = "label"

    // ── Notification ──
    const val NOTIF_CHANNEL_TIMER = "timer_channel"
    const val NOTIF_ID_TIMER      = 2001

    // ── PendingIntent Request Codes ──
    const val RC_NOTIF_TAP = 3000
    const val RC_PAUSE     = 3001
    const val RC_RESUME    = 3002
    const val RC_RESET     = 3003
    const val RC_ALARM     = 3004

    // ── JS Event Names ──
    const val EVENT_STARTED        = "timerStarted"
    const val EVENT_PAUSED         = "timerPaused"
    const val EVENT_RESUMED        = "timerResumed"
    const val EVENT_RESET          = "timerReset"
    const val EVENT_FINISHED       = "timerFinished"
    const val EVENT_TICK           = "timerTick"
    const val EVENT_STATE_RESTORED = "timerStateRestored"

    // ── SharedPreferences ──
    const val PREFS_NAME = "timer_prefs"
}
