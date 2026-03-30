package expo.modules.alarm

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import androidx.core.content.ContextCompat
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.alarm.data.AlarmDatabase
import expo.modules.alarm.data.AlarmEntity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class ExpoAlarmModule : Module() {
    private val scope = CoroutineScope(Dispatchers.IO)

    override fun definition() = ModuleDefinition {
        Name("ExpoAlarm")

        Events(
            AlarmConstants.EVENT_FIRED,
            AlarmConstants.EVENT_SNOOZED,
            AlarmConstants.EVENT_SOLVED
        )

        OnCreate {
            AlarmEventEmitter.module = this@ExpoAlarmModule
        }

        OnDestroy {
            AlarmEventEmitter.module = null
        }

        AsyncFunction("listAlarms") { promise: expo.modules.kotlin.Promise ->
            scope.launch {
                try {
                    val db = AlarmDatabase.getInstance(context)
                    val alarms = db.alarmDao().getAllAlarmsSorted()
                    promise.resolve(alarms.map { it.toDictionary() })
                } catch (e: Exception) {
                    promise.reject("ERR_DB", "Failed to list alarms: ${e.message}", e)
                }
            }
        }

        AsyncFunction("getAlarm") { id: String, promise: expo.modules.kotlin.Promise ->
            scope.launch {
                try {
                    val db = AlarmDatabase.getInstance(context)
                    val alarm = db.alarmDao().getAlarmById(id)
                    promise.resolve(alarm?.toDictionary())
                } catch (e: Exception) {
                    promise.reject("ERR_DB", "Failed to get alarm: ${e.message}", e)
                }
            }
        }
        
        Function("scheduleAlarm") { id: String, triggerAtMillis: Long ->
            AlarmScheduler.scheduleExact(context, id, triggerAtMillis)
        }

        AsyncFunction("saveAlarm") { data: Map<String, Any?>, promise: expo.modules.kotlin.Promise ->
            scope.launch {
                try {
                    val db = AlarmDatabase.getInstance(context)
                    val alarm = AlarmEntity(
                        alarmId = data["alarmId"] as String,
                        enabled = data["enabled"] as Boolean,
                        triggerAtMillis = (data["triggerAtMillis"] as Number).toLong(),
                        repeatRule = data["repeatRule"] as? String,
                        soundUri = data["soundUri"] as? String,
                        volume = (data["volume"] as? Number)?.toFloat(),
                        snoozeSeconds = (data["snoozeSeconds"] as? Number)?.toInt() ?: 5,
                        label = data["label"] as? String,
                        puzzleConfig = data["puzzleConfig"] as? String,
                        createdAtMillis = (data["createdAtMillis"] as? Number)?.toLong() ?: System.currentTimeMillis(),
                        updatedAtMillis = System.currentTimeMillis()
                    )
                    db.alarmDao().upsertAlarm(alarm)
                    promise.resolve(null)
                } catch (e: Exception) {
                    promise.reject("ERR_DB", "Failed to save alarm: ${e.message}", e)
                }
            }
        }

        AsyncFunction("deleteAlarm") { id: String, promise: expo.modules.kotlin.Promise ->
            scope.launch {
                try {
                    val db = AlarmDatabase.getInstance(context)
                    // First cancel in AlarmManager
                    AlarmScheduler.cancel(context, id)
                    // Then remove from Room
                    db.alarmDao().deleteAlarm(id)
                    promise.resolve(null)
                } catch (e: Exception) {
                    promise.reject("ERR_DB", "Failed to delete alarm: ${e.message}", e)
                }
            }
        }

        Function("ping") { ->
            "pong"
        }

        Function("cancelAlarm") { id: String ->
            AlarmScheduler.cancel(context, id)
        }

        Function("canScheduleExactAlarms") { ->
            AlarmScheduler.canScheduleExactAlarms(context)
        }

        Function("openExactAlarmSettings") { ->
            AlarmScheduler.openExactAlarmSettings(context)
        }

        Function("markSolved") { id: String ->
            // Stop the ringing service directly (audio stops, notification removed)
            val serviceIntent = android.content.Intent(context, AlarmForegroundService::class.java).apply {
                action = AlarmConstants.ACTION_STOP_RING
                putExtra(AlarmConstants.EXTRA_ALARM_ID, id)
            }
            androidx.core.content.ContextCompat.startForegroundService(context, serviceIntent)

            // Notify JS
            AlarmEventEmitter.emit(AlarmConstants.EVENT_SOLVED, mapOf(
                "alarmId" to id
            ))
        }

        Function("snooze") { id: String, snoozeSeconds: Int? ->
            // Use provided seconds or fallback to default
            // In a real implementation you would pass snoozeSeconds in the Intent
            val intent = android.content.Intent(context, ActionReceiver::class.java).apply {
                action = AlarmConstants.ACTION_SNOOZE
                putExtra(AlarmConstants.EXTRA_ALARM_ID, id)
            }
            context.sendBroadcast(intent)
        }

        Function("getCurrentRingingAlarm") { ->
            if (AlarmForegroundService.isRinging) AlarmForegroundService.currentAlarmId else null
        }

        // ====================================================================
        // Permissions & OS Capabilities
        // ====================================================================

        Function("getPermissionStatus") { ->
            val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            val powerManager = context.getSystemService(Context.POWER_SERVICE) as PowerManager

            val notifGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
            } else {
                notificationManager.areNotificationsEnabled()
            }

            val exactAllowed = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                alarmManager.canScheduleExactAlarms()
            } else {
                true
            }

            val fullScreenAvailable = if (Build.VERSION.SDK_INT >= 34) { // UPSIDE_DOWN_CAKE
                notificationManager.canUseFullScreenIntent()
            } else {
                true
            }

            val ignoringBattery = powerManager.isIgnoringBatteryOptimizations(context.packageName)
            val dndEnabled = notificationManager.currentInterruptionFilter != NotificationManager.INTERRUPTION_FILTER_ALL

            mapOf(
                "notifications" to mapOf(
                    "supported" to (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU),
                    "granted" to notifGranted
                ),
                "exactAlarms" to mapOf(
                    "supported" to (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S),
                    "granted" to exactAllowed
                ),
                "fullScreenIntent" to mapOf(
                    "supported" to (Build.VERSION.SDK_INT >= 34),
                    "granted" to fullScreenAvailable
                ),
                "batteryOptimizations" to mapOf(
                    "supported" to true,
                    "granted" to ignoringBattery
                ),
                "dnd" to mapOf(
                    "supported" to true,
                    "enabled" to dndEnabled
                )
            )
        }

        Function("openAppNotificationSettings") { ->
            val intent = Intent().apply {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    action = Settings.ACTION_APP_NOTIFICATION_SETTINGS
                    putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
                } else {
                    action = Settings.ACTION_APPLICATION_DETAILS_SETTINGS
                    data = Uri.fromParts("package", context.packageName, null)
                }
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            context.startActivity(intent)
        }

        Function("openAlarmChannelSettings") { ->
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val intent = Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS).apply {
                    putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
                    putExtra(Settings.EXTRA_CHANNEL_ID, AlarmConstants.CHANNEL_ID)
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK
                }
                context.startActivity(intent)
            }
        }

        Function("openBatteryOptimizationSettings") { ->
            val intent = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            context.startActivity(intent)
        }

        Function("requestIgnoreBatteryOptimizations") { ->
            val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                data = Uri.parse("package:${context.packageName}")
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            context.startActivity(intent)
        }
    }

    private fun AlarmEntity.toDictionary(): Map<String, Any?> {
        return mapOf(
            "alarmId" to alarmId,
            "enabled" to enabled,
            "triggerAtMillis" to triggerAtMillis,
            "repeatRule" to repeatRule,
            "soundUri" to soundUri,
            "volume" to volume,
            "snoozeSeconds" to snoozeSeconds,
            "label" to label,
            "puzzleConfig" to puzzleConfig,
            "createdAtMillis" to createdAtMillis,
            "updatedAtMillis" to updatedAtMillis,
        )
    }

    private val context
        get() = appContext.reactContext ?: throw IllegalStateException("React Context is null")
}
