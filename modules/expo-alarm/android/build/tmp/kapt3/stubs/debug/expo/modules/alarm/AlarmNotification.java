package expo.modules.alarm;

/**
 * Centralized notification building:
 *  - ensureChannel() — create/update the alarm notification channel
 *  - buildRinging()  — full-screen intent notification for active alarm
 *
 * Keeps notification construction out of ForegroundService to stay clean.
 */
@kotlin.Metadata(mv = {2, 1, 0}, k = 1, xi = 48, d1 = {"\u0000\f\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0002\b\u0003\b\u00c6\u0002\u0018\u00002\u00020\u0001B\t\b\u0002\u00a2\u0006\u0004\b\u0002\u0010\u0003\u00a8\u0006\u0004"}, d2 = {"Lexpo/modules/alarm/AlarmNotification;", "", "<init>", "()V", "expo-alarm_debug"})
public final class AlarmNotification {
    @org.jetbrains.annotations.NotNull()
    public static final expo.modules.alarm.AlarmNotification INSTANCE = null;
    
    private AlarmNotification() {
        super();
    }
}