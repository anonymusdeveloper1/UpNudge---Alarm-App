import ExpoModulesCore

struct VolumeRampRecord: Record {
  @Field var enabled: Bool = false
  @Field var durationMs: Int = 0
}

struct SnoozePolicyRecord: Record {
  @Field var allowed: Bool = false
  @Field var maxTimes: Int = 0
  @Field var durationMinutes: Int = 0
}

struct AlarmRecord: Record {
  @Field var id: String = ""
  @Field var enabled: Bool = false
  @Field var label: String = ""
  @Field var hour: Int = 0
  @Field var minute: Int = 0
  @Field var timezone: String = ""
  @Field var repeatDays: [Int] = []
  @Field var soundAssetName: String = ""
  @Field var volumeRamp: VolumeRampRecord = VolumeRampRecord()
  @Field var puzzleType: String = ""
  @Field var puzzleDifficulty: String = ""
  @Field var snoozePolicy: SnoozePolicyRecord? = nil
  @Field var createdAt: Double = 0
  @Field var updatedAt: Double = 0
  @Field var nextTriggerAt: Double = 0
}

struct CapabilitiesStatusRecord: Record {
  @Field var notificationsGranted: Bool = false
  @Field var canScheduleExactAlarms: Bool = true
  @Field var canUseFullScreenIntent: Bool = true
  @Field var batteryOptimized: Bool = false
}

struct RingingStateRecord: Record {
  @Field var ringing: Bool = false
  @Field var alarmId: String? = nil
}

public class ExpoAlarmModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ExpoAlarm")
    
    Events("onAlarmRinging")

    Function("scheduleAlarm") { (alarm: AlarmRecord) in
      // TODO: iOS local notification scheduling
    }

    Function("cancelAlarm") { (alarmId: String) in
      // TODO: iOS cancel local notification
    }

    Function("updateAlarm") { (alarm: AlarmRecord) in
      // TODO: iOS cancel and reschedule
    }

    Function("stopCurrentAlarm") { (alarmId: String) in
      // TODO: iOS stop music/sound if playing from app
    }

    Function("getRingingState") { () -> RingingStateRecord in
      var state = RingingStateRecord()
      state.ringing = false
      return state
    }

    Function("getCapabilitiesStatus") { () -> CapabilitiesStatusRecord in
      // TODO: iOS UNUserNotificationCenter status check
      return CapabilitiesStatusRecord()
    }

    Function("openSettingsFor") { (capability: String) in
      // TODO: iOS UIApplication.shared.open settings url
    }
  }
}
