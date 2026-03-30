package expo.modules.alarm;

/**
 * Single source of truth for all alarm system constants.
 * Every component references this file — no magic strings elsewhere.
 */
@kotlin.Metadata(mv = {2, 1, 0}, k = 1, xi = 48, d1 = {"\u0000$\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0002\b\u0003\n\u0002\u0010\u000e\n\u0002\b\u0006\n\u0002\u0010\b\n\u0002\b\u0002\n\u0002\u0010\t\n\u0002\b\u000f\b\u00c6\u0002\u0018\u00002\u00020\u0001B\t\b\u0002\u00a2\u0006\u0004\b\u0002\u0010\u0003J\u000e\u0010\u001b\u001a\u00020\f2\u0006\u0010\u001c\u001a\u00020\u0005J\u000e\u0010\u001d\u001a\u00020\f2\u0006\u0010\u001c\u001a\u00020\u0005R\u000e\u0010\u0004\u001a\u00020\u0005X\u0086T\u00a2\u0006\u0002\n\u0000R\u000e\u0010\u0006\u001a\u00020\u0005X\u0086T\u00a2\u0006\u0002\n\u0000R\u000e\u0010\u0007\u001a\u00020\u0005X\u0086T\u00a2\u0006\u0002\n\u0000R\u000e\u0010\b\u001a\u00020\u0005X\u0086T\u00a2\u0006\u0002\n\u0000R\u000e\u0010\t\u001a\u00020\u0005X\u0086T\u00a2\u0006\u0002\n\u0000R\u000e\u0010\n\u001a\u00020\u0005X\u0086T\u00a2\u0006\u0002\n\u0000R\u000e\u0010\u000b\u001a\u00020\fX\u0086T\u00a2\u0006\u0002\n\u0000R\u000e\u0010\r\u001a\u00020\u0005X\u0086T\u00a2\u0006\u0002\n\u0000R\u000e\u0010\u000e\u001a\u00020\u000fX\u0086T\u00a2\u0006\u0002\n\u0000R\u000e\u0010\u0010\u001a\u00020\u000fX\u0086T\u00a2\u0006\u0002\n\u0000R\u000e\u0010\u0011\u001a\u00020\u0005X\u0086T\u00a2\u0006\u0002\n\u0000R\u000e\u0010\u0012\u001a\u00020\u0005X\u0086T\u00a2\u0006\u0002\n\u0000R\u000e\u0010\u0013\u001a\u00020\u0005X\u0086T\u00a2\u0006\u0002\n\u0000R\u0011\u0010\u0014\u001a\u00020\f8F\u00a2\u0006\u0006\u001a\u0004\b\u0015\u0010\u0016R\u0011\u0010\u0017\u001a\u00020\f8F\u00a2\u0006\u0006\u001a\u0004\b\u0018\u0010\u0016R\u0011\u0010\u0019\u001a\u00020\f8F\u00a2\u0006\u0006\u001a\u0004\b\u001a\u0010\u0016\u00a8\u0006\u001e"}, d2 = {"Lexpo/modules/alarm/AlarmConstants;", "", "<init>", "()V", "ACTION_FIRE", "", "ACTION_SNOOZE", "ACTION_SOLVE", "ACTION_SHOW", "EXTRA_ALARM_ID", "CHANNEL_ID", "NOTIF_ID_BASE", "", "WAKELOCK_TAG", "WAKELOCK_TIMEOUT", "", "SNOOZE_DURATION_MS", "EVENT_FIRED", "EVENT_SNOOZED", "EVENT_SOLVED", "PI_FLAGS_MUTABLE", "getPI_FLAGS_MUTABLE", "()I", "PI_FLAGS_IMMUTABLE", "getPI_FLAGS_IMMUTABLE", "PI_FLAGS_NO_CREATE", "getPI_FLAGS_NO_CREATE", "notifId", "alarmId", "requestCode", "expo-alarm_debug"})
public final class AlarmConstants {
    @org.jetbrains.annotations.NotNull()
    public static final java.lang.String ACTION_FIRE = "expo.modules.alarm.ACTION_FIRE";
    @org.jetbrains.annotations.NotNull()
    public static final java.lang.String ACTION_SNOOZE = "expo.modules.alarm.ACTION_SNOOZE";
    @org.jetbrains.annotations.NotNull()
    public static final java.lang.String ACTION_SOLVE = "expo.modules.alarm.ACTION_SOLVE";
    @org.jetbrains.annotations.NotNull()
    public static final java.lang.String ACTION_SHOW = "expo.modules.alarm.ACTION_SHOW";
    @org.jetbrains.annotations.NotNull()
    public static final java.lang.String EXTRA_ALARM_ID = "alarm_id";
    @org.jetbrains.annotations.NotNull()
    public static final java.lang.String CHANNEL_ID = "upnudge_alarm_channel";
    public static final int NOTIF_ID_BASE = 7000;
    @org.jetbrains.annotations.NotNull()
    public static final java.lang.String WAKELOCK_TAG = "UpNudge:AlarmWakeLock";
    public static final long WAKELOCK_TIMEOUT = 60000L;
    public static final long SNOOZE_DURATION_MS = 300000L;
    @org.jetbrains.annotations.NotNull()
    public static final java.lang.String EVENT_FIRED = "onAlarmFired";
    @org.jetbrains.annotations.NotNull()
    public static final java.lang.String EVENT_SNOOZED = "onAlarmSnoozed";
    @org.jetbrains.annotations.NotNull()
    public static final java.lang.String EVENT_SOLVED = "onAlarmSolved";
    @org.jetbrains.annotations.NotNull()
    public static final expo.modules.alarm.AlarmConstants INSTANCE = null;
    
    private AlarmConstants() {
        super();
    }
    
    public final int getPI_FLAGS_MUTABLE() {
        return 0;
    }
    
    public final int getPI_FLAGS_IMMUTABLE() {
        return 0;
    }
    
    public final int getPI_FLAGS_NO_CREATE() {
        return 0;
    }
    
    /**
     * Stable notification ID per alarm.
     */
    public final int notifId(@org.jetbrains.annotations.NotNull()
    java.lang.String alarmId) {
        return 0;
    }
    
    /**
     * Stable PendingIntent request code per alarm.
     */
    public final int requestCode(@org.jetbrains.annotations.NotNull()
    java.lang.String alarmId) {
        return 0;
    }
}