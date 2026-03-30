package expo.modules.alarm.data

import androidx.room.Entity
import androidx.room.PrimaryKey

/**
 * Room @Entity — alarm data model.
 */
@Entity(tableName = "alarms")
data class AlarmEntity(
    @PrimaryKey val alarmId: String,
    val enabled: Boolean,
    val triggerAtMillis: Long,
    val repeatRule: String?,            // JSON string for now
    val soundUri: String?,
    val volume: Float?,
    val snoozeSeconds: Int = 5,
    val label: String?,
    val puzzleConfig: String?,          // JSON string
    val createdAtMillis: Long,
    val updatedAtMillis: Long
)
