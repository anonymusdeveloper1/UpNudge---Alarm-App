package expo.modules.alarm.data

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query

/**
 * Room @Dao — alarm CRUD queries.
 */
@Dao
interface AlarmDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    fun upsertAlarm(alarm: AlarmEntity): Long

    @Query("SELECT * FROM alarms WHERE alarmId = :alarmId LIMIT 1")
    fun getAlarmById(alarmId: String): AlarmEntity?

    @Query("SELECT * FROM alarms ORDER BY triggerAtMillis ASC")
    fun getAllAlarmsSorted(): List<AlarmEntity>

    @Query("SELECT * FROM alarms WHERE enabled = 1 ORDER BY triggerAtMillis ASC")
    fun getEnabledAlarms(): List<AlarmEntity>

    @Query("DELETE FROM alarms WHERE alarmId = :alarmId")
    fun deleteAlarm(alarmId: String): Int

    @Query("UPDATE alarms SET enabled = :enabled, updatedAtMillis = :updatedAtMillis WHERE alarmId = :alarmId")
    fun setEnabled(alarmId: String, enabled: Boolean, updatedAtMillis: Long): Int
}
