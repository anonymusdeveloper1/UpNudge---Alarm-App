package expo.modules.alarm.data;

/**
 * Room @Dao — alarm CRUD queries.
 */
@kotlin.Metadata(mv = {2, 1, 0}, k = 1, xi = 48, d1 = {"\u00006\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0000\n\u0002\u0010\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0010\u000e\n\u0002\b\u0002\n\u0002\u0010 \n\u0002\b\u0004\n\u0002\u0010\u000b\n\u0000\n\u0002\u0010\t\n\u0002\b\u0002\bg\u0018\u00002\u00020\u0001J\u0016\u0010\u0002\u001a\u00020\u00032\u0006\u0010\u0004\u001a\u00020\u0005H\u00a7@\u00a2\u0006\u0002\u0010\u0006J\u0018\u0010\u0007\u001a\u0004\u0018\u00010\u00052\u0006\u0010\b\u001a\u00020\tH\u00a7@\u00a2\u0006\u0002\u0010\nJ\u0014\u0010\u000b\u001a\b\u0012\u0004\u0012\u00020\u00050\fH\u00a7@\u00a2\u0006\u0002\u0010\rJ\u0016\u0010\u000e\u001a\u00020\u00032\u0006\u0010\b\u001a\u00020\tH\u00a7@\u00a2\u0006\u0002\u0010\nJ&\u0010\u000f\u001a\u00020\u00032\u0006\u0010\b\u001a\u00020\t2\u0006\u0010\u0010\u001a\u00020\u00112\u0006\u0010\u0012\u001a\u00020\u0013H\u00a7@\u00a2\u0006\u0002\u0010\u0014\u00a8\u0006\u0015"}, d2 = {"Lexpo/modules/alarm/data/AlarmDao;", "", "upsertAlarm", "", "alarm", "Lexpo/modules/alarm/data/AlarmEntity;", "(Lexpo/modules/alarm/data/AlarmEntity;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;", "getAlarmById", "alarmId", "", "(Ljava/lang/String;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;", "getAllAlarmsSorted", "", "(Lkotlin/coroutines/Continuation;)Ljava/lang/Object;", "deleteAlarm", "setEnabled", "enabled", "", "updatedAtMillis", "", "(Ljava/lang/String;ZJLkotlin/coroutines/Continuation;)Ljava/lang/Object;", "expo-alarm_debug"})
@androidx.room.Dao()
public abstract interface AlarmDao {
    
    @androidx.room.Insert(onConflict = 1)
    @org.jetbrains.annotations.Nullable()
    public abstract java.lang.Object upsertAlarm(@org.jetbrains.annotations.NotNull()
    expo.modules.alarm.data.AlarmEntity alarm, @org.jetbrains.annotations.NotNull()
    kotlin.coroutines.Continuation<? super kotlin.Unit> $completion);
    
    @androidx.room.Query(value = "SELECT * FROM alarms WHERE alarmId = :alarmId LIMIT 1")
    @org.jetbrains.annotations.Nullable()
    public abstract java.lang.Object getAlarmById(@org.jetbrains.annotations.NotNull()
    java.lang.String alarmId, @org.jetbrains.annotations.NotNull()
    kotlin.coroutines.Continuation<? super expo.modules.alarm.data.AlarmEntity> $completion);
    
    @androidx.room.Query(value = "SELECT * FROM alarms ORDER BY triggerAtMillis ASC")
    @org.jetbrains.annotations.Nullable()
    public abstract java.lang.Object getAllAlarmsSorted(@org.jetbrains.annotations.NotNull()
    kotlin.coroutines.Continuation<? super java.util.List<expo.modules.alarm.data.AlarmEntity>> $completion);
    
    @androidx.room.Query(value = "DELETE FROM alarms WHERE alarmId = :alarmId")
    @org.jetbrains.annotations.Nullable()
    public abstract java.lang.Object deleteAlarm(@org.jetbrains.annotations.NotNull()
    java.lang.String alarmId, @org.jetbrains.annotations.NotNull()
    kotlin.coroutines.Continuation<? super kotlin.Unit> $completion);
    
    @androidx.room.Query(value = "UPDATE alarms SET enabled = :enabled, updatedAtMillis = :updatedAtMillis WHERE alarmId = :alarmId")
    @org.jetbrains.annotations.Nullable()
    public abstract java.lang.Object setEnabled(@org.jetbrains.annotations.NotNull()
    java.lang.String alarmId, boolean enabled, long updatedAtMillis, @org.jetbrains.annotations.NotNull()
    kotlin.coroutines.Continuation<? super kotlin.Unit> $completion);
}