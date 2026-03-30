package expo.modules.alarm;

/**
 * Shown over the lock screen when an alarm fires via full-screen intent.
 *
 * Will extend AppCompatActivity once appcompat dependency is added in implementation step.
 * Flags: showWhenLocked=true, turnScreenOn=true, keepScreenOn=true
 * Layout: programmatic (no XML) — alarm label, Solve button, Snooze button
 *
 * Solve → sends ACTION_SOLVE to AlarmForegroundService → finish()
 * Snooze → sends ACTION_SNOOZE to AlarmForegroundService → finish()
 */
@kotlin.Metadata(mv = {2, 1, 0}, k = 1, xi = 48, d1 = {"\u0000\u0018\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0010\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\u0018\u00002\u00020\u0001B\u0007\u00a2\u0006\u0004\b\u0002\u0010\u0003J\u0012\u0010\u0004\u001a\u00020\u00052\b\u0010\u0006\u001a\u0004\u0018\u00010\u0007H\u0014\u00a8\u0006\b"}, d2 = {"Lexpo/modules/alarm/AlarmActivity;", "Landroid/app/Activity;", "<init>", "()V", "onCreate", "", "savedInstanceState", "Landroid/os/Bundle;", "expo-alarm_debug"})
public final class AlarmActivity extends android.app.Activity {
    
    public AlarmActivity() {
        super();
    }
    
    @java.lang.Override()
    protected void onCreate(@org.jetbrains.annotations.Nullable()
    android.os.Bundle savedInstanceState) {
    }
}