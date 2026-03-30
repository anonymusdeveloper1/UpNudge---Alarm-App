# UpNudge Alarm System — Architecture Spec

> **Status:** Scaffolding only — no business logic implemented yet.
> **Platform:** Android-first (Expo prebuild / Dev Client)

---

## 1. Pipeline Stages

```
┌──────────┐    ┌────────────┐    ┌──────────────────────┐    ┌────────────────┐    ┌───────────────┐    ┌─────────┐
│ SCHEDULE │───▶│    FIRE    │───▶│        RING          │───▶│       UI       │───▶│ SOLVE/SNOOZE  │───▶│ CLEANUP │
│          │    │            │    │                      │    │                │    │               │    │         │
│ JS calls │    │ AlarmMgr   │    │ ForegroundService    │    │ Lock: Activity │    │ Solve: stop   │    │ Cancel  │
│ native   │    │ fires      │    │ starts audio +       │    │ Unlock: HeadsUp│    │ Snooze: 5min  │    │ notif,  │
│ schedule │    │ Receiver   │    │ notification         │    │ notification   │    │ reschedule    │    │ audio,  │
│ method   │    │ onReceive  │    │                      │    │                │    │               │    │ service │
└──────────┘    └────────────┘    └──────────────────────┘    └────────────────┘    └───────────────┘    └─────────┘
```

### Stage Details

| Stage | Trigger | Component | Output |
|-------|---------|-----------|--------|
| **Schedule** | JS `scheduleAlarm()` | `AlarmScheduler` | PendingIntent registered with AlarmManager |
| **Fire** | AlarmManager fires at `triggerAtMillis` | `AlarmReceiver` | Acquires WakeLock, starts service |
| **Ring** | Service `onStartCommand` | `AlarmForegroundService` | Audio plays on ALARM stream, notification shown |
| **UI** | Full-screen intent / notification tap | `AlarmActivity` (locked) or notification actions (unlocked) | Puzzle or dismiss UI |
| **Solve/Snooze** | User action | Service handles `ACTION_SOLVE` / `ACTION_SNOOZE` | Audio stops; snooze reschedules |
| **Cleanup** | Solve or snooze | Service | Stops foreground, releases WakeLock, emits JS event |

---

## 2. Component Responsibilities

| Component | File | Responsibility |
|-----------|------|---------------|
| **AlarmConstants** | `AlarmConstants.kt` | All intent actions, extras, channel IDs, request codes |
| **AlarmScheduler** | `AlarmScheduler.kt` | `setAlarmClock()` / `setExactAndAllowWhileIdle()`, cancel, snooze reschedule |
| **AlarmReceiver** | `AlarmReceiver.kt` | `BroadcastReceiver` — acquires WakeLock, starts `AlarmForegroundService` |
| **AlarmForegroundService** | `AlarmForegroundService.kt` | Plays audio (ALARM stream), manages notification lifecycle, handles solve/snooze |
| **AlarmActivity** | `AlarmActivity.kt` | Lock-screen UI (`showWhenLocked`, `turnScreenOn`) with Solve + Snooze buttons |
| **AlarmNotification** | `AlarmNotification.kt` | Channel creation, heads-up notification builder, full-screen intent, action buttons |
| **BootReceiver** | `BootReceiver.kt` | `BOOT_COMPLETED` — reads DB, reschedules all enabled alarms |
| **AlarmEntity** | `data/AlarmEntity.kt` | Room `@Entity` — alarm data model |
| **AlarmDao** | `data/AlarmDao.kt` | Room `@Dao` — CRUD queries |
| **AlarmDatabase** | `data/AlarmDatabase.kt` | Room singleton database |
| **ExpoAlarmModule** | `ExpoAlarmModule.kt` | Expo native module bridge (JS ↔ Kotlin) |

---

## 3. Constants & Event Names

### Intent Actions
```
expo.modules.alarm.ACTION_FIRE      → AlarmReceiver
expo.modules.alarm.ACTION_SNOOZE    → AlarmForegroundService
expo.modules.alarm.ACTION_SOLVE     → AlarmForegroundService
expo.modules.alarm.ACTION_SHOW      → AlarmActivity
```

### Intent Extras
```
EXTRA_ALARM_ID  = "alarm_id"   (String)
```

### Notification
```
CHANNEL_ID      = "upnudge_alarm_channel"
NOTIF_ID_BASE   = 7000
notifId(id)     = NOTIF_ID_BASE + (id.hashCode() & 0xFFFF)
```

### Request Codes (PendingIntent)
```
requestCode(id) = id.hashCode() & 0x7FFFFFFF
```

### WakeLock
```
WAKELOCK_TAG    = "UpNudge:AlarmWakeLock"
WAKELOCK_TIMEOUT = 60_000L  (60 seconds)
```

### JS Events (emitted to React Native)
```
onAlarmFired    → { alarmId, label }
onAlarmSnoozed  → { alarmId, snoozeUntilMs }
onAlarmSolved   → { alarmId }
```

### Snooze
```
SNOOZE_DURATION_MS = 5 * 60 * 1000  (5 minutes)
```

---

## 4. Data Model (Room)

```kotlin
@Entity(tableName = "alarms")
data class AlarmEntity(
    @PrimaryKey val alarmId: String,
    val triggerAtMillis: Long,
    val repeatDays: String,          // "1,3,5" or ""
    val enabled: Boolean,
    val label: String,
    val soundUri: String,
    val snoozeAllowed: Boolean,
    val snoozeDurationMs: Long,
    val puzzleType: String,
    val puzzleDifficulty: String,
)
```

---

## 5. TypeScript Interface

```typescript
// src/alarm/alarmTypes.ts
interface NativeAlarm {
    alarmId: string;
    triggerAtMillis: number;
    repeatDays: number[];
    enabled: boolean;
    label: string;
    soundUri: string;
    snoozeAllowed: boolean;
    snoozeDurationMs: number;
    puzzleType: string;
    puzzleDifficulty: string;
}
```

---

## 6. File Tree

```
modules/expo-alarm/
├── android/
│   ├── build.gradle
│   └── src/main/
│       ├── AndroidManifest.xml
│       └── java/expo/modules/alarm/
│           ├── AlarmConstants.kt        ← all constants
│           ├── AlarmScheduler.kt        ← AlarmManager wrapper
│           ├── AlarmReceiver.kt         ← BroadcastReceiver
│           ├── AlarmForegroundService.kt← audio + notification lifecycle
│           ├── AlarmActivity.kt         ← lock-screen UI
│           ├── AlarmNotification.kt     ← notification builder
│           ├── BootReceiver.kt          ← reboot reschedule
│           ├── ExpoAlarmModule.kt       ← JS bridge (existing stub)
│           └── data/
│               ├── AlarmEntity.kt       ← Room entity
│               ├── AlarmDao.kt          ← Room DAO
│               └── AlarmDatabase.kt     ← Room singleton
├── src/
│   ├── ExpoAlarmModule.ts               ← native module require
│   └── ExpoAlarm.types.ts              ← TS types
└── index.ts

src/alarm/
├── alarmTypes.ts                        ← TS alarm types & interfaces
├── alarmNative.ts                       ← native module wrapper
└── alarmEvents.ts                       ← event listener setup
```
