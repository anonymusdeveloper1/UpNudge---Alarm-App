/**
 * UpNudge Alarm System — TypeScript Type Definitions
 *
 * These interfaces mirror the Kotlin data model and are used by the JS bridge.
 * Keep in sync with AlarmEntity.kt and ExpoAlarmModule records.
 */

// ── Native alarm record (sent to/from Kotlin) ───────────────────────────────

export interface NativeAlarm {
    alarmId: string;
    enabled: boolean;
    triggerAtMillis: number;
    repeatRule: string | null;
    soundUri: string | null;
    volume: number | null;
    snoozeSeconds: number;
    label: string | null;
    puzzleConfig: string | null;
    createdAtMillis: number;
    updatedAtMillis: number;
}

// ── Capabilities status (returned by getCapabilitiesStatus) ──────────────────

export interface AlarmCapabilities {
    notificationsGranted: boolean;
    canScheduleExactAlarms: boolean;
    canUseFullScreenIntent: boolean;
    batteryOptimized: boolean;
}

// ── Permission/capability key (passed to openSettingsFor) ────────────────────

export type CapabilityKey =
    | 'exact_alarms'
    | 'full_screen'
    | 'notifications'
    | 'battery';

// ── Ringing state (returned by getRingingState) ──────────────────────────────

export interface RingingState {
    ringing: boolean;
    alarmId?: string;
}

// ── JS event payloads ────────────────────────────────────────────────────────

export interface AlarmFiredEvent {
    alarmId: string;
    label: string;
}

export interface AlarmSnoozedEvent {
    alarmId: string;
    snoozeUntilMs: number;
}

export interface AlarmSolvedEvent {
    alarmId: string;
}
