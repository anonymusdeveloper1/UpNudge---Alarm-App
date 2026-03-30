# UpNudge Alarm System: Testing & Validation Guide

This document outlines the rigorous testing required to guarantee the reliability of the native Android alarm pipeline (AlarmManager → BroadcastReceiver → ForegroundService → React Native).

## 📊 1. Core Test Matrix

The alarm engine MUST fire, play audio, and show a heads-up notification in **ALL** of the following device states.

| Test Case | Pre-Condition | Expected Result | Pass/Fail |
| :--- | :--- | :--- | :--- |
| **Foreground** | App is open and active on screen. | Instantly routes to `appnudge://alarm`, plays audio, notification drops down. | [ ] |
| **Background** | App is open but user is on Home Screen. | Notification drops down, audio plays. Tapping routes to app. | [ ] |
| **Force-Killed (Swiped)** | App is swiped away from Recents screen. | OS cold-starts the `AlarmReceiver`, triggers Wakelock, Audio starts, Notification drops down. | [ ] |
| **Device Locked (Screen Off)** | Phone is asleep. App is backgrounded or killed. | High-priority Wakelock turns the screen ON. Full-Screen Intent launches `AlarmActivity` which immediately routes to React Native lock screen UI. Audio blasts. | [ ] |

### Lifecycle Tests
| Action | Expected Result | Pass/Fail |
| :--- | :--- | :--- |
| **Snooze** | Audio stops immediately. Notification dismissed. Alarm reschedules for T+5 seconds. | [ ] |
| **Solve Puzzle** | Audio stops immediately. JS receives event payload. | [ ] |
| **Device Reboot** | Reboot phone after scheduling alarm. | `BootReceiver` runs natively on `BOOT_COMPLETED`, reconstructs alarm via AlarmManager, fires correctly. | [ ] |
| **In-Call (Edge case)** | Schedule alarm, be on a phone call. | Audio ducking (if configured) or notification plays softly. Does not crash. | [ ] |

---

## 🔍 2. Troubleshooting Guide

If an alarm fails to fire or audio does not play, verify the following System level settings.

### Android 13+ (API 33+) Restrictions
1. **`POST_NOTIFICATIONS` Permission**: By default, foreground services are completely forbidden from showing notifications on Android 13+ unless explicitly granted at runtime.
   - *Fix: Trigger `notifee.requestPermission()` before allowing the user to schedule their first alarm.*
2. **`SCHEDULE_EXACT_ALARM`**: Some Android 14+ OEM flavors strip exact alarm permission.
   - *Fix: Call `canScheduleExactAlarms()`. If false, trigger `openExactAlarmSettings()`.*
3. **Doze Mode & Battery Optimization**: Deep Doze can delay alarms. Our Native `WakeLockHolder` handles standard Doze, but aggressive OEM battery savers (Xiaomi/Samsung) might still suppress.
   - *Fix: Prompt user to disable battery optimizations for UpNudge in app info settings.*
4. **Do Not Disturb (DND)**: By default, alarms bypass DND, but users can explicitly block Alarm channels in DND settings. Ensure the `upnudge_alarm_channel` is flagged to bypass DND natively.

---

## 📝 3. Native Logging Expectations

To debug the pipeline, open Logcat and filter by `Alarm` or `WakeLock`. A successful kill-state alarm blast should log the following sequence cleanly:

```log
// Scheduling
I/AlarmScheduler: Scheduled exact alarm for ID test_id at 16789000...

// Firing (App is Dead/Killed)
I/AlarmReceiver: Received ACTION_FIRE for alarm test_id
I/WakeLockHolder: WakeLock UpNudge:AlarmWakeLock ACQUIRED
I/AlarmForegroundService: onStartCommand: action=expo.modules.alarm.ACTION_START_RING, alarmId=test_id
I/AlarmForegroundService: handleStartRing: Ringing activated for test_id
I/WakeLockHolder: WakeLock RELEASED
I/AlarmForegroundService: startAudio: MediaPlayer started looping

// Solving
I/ActionReceiver: ActionReceiver fired. Action: expo.modules.alarm.ACTION_SOLVE
I/AlarmForegroundService: onStartCommand: action=expo.modules.alarm.ACTION_STOP_RING
I/AlarmForegroundService: stopAudio: MediaPlayer stopped and released
```
