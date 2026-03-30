/**
 * UpNudge Alarm System — Native Module Wrapper
 *
 * Thin typed wrapper around ExpoAlarmModule native functions.
 * Each function maps 1:1 to the Kotlin ExpoAlarmModule.
 * Each function maps 1:1 to the Kotlin ExpoAlarmModule.
 */

import { EventEmitter, EventSubscription } from 'expo-modules-core';

import type { NativeAlarm, AlarmCapabilities, CapabilityKey, RingingState } from './alarmTypes';

// ── Schedule / Manage ────────────────────────────────────────────────────────

/** Schedule a new exact alarm via native AlarmManager. */
export async function scheduleAlarm(alarmId: string, triggerAtMillis: number): Promise<void> {
    ExpoAlarmModule.scheduleAlarm(alarmId, triggerAtMillis);
}

/** Update an existing alarm (cancel + reschedule). */
export async function updateAlarm(_alarm: NativeAlarm): Promise<void> {
    // TODO: ExpoAlarmModule.updateAlarm(alarm)
    throw new Error('Not implemented');
}

/** Cancel an alarm via native AlarmManager. */
export async function cancelAlarm(alarmId: string): Promise<void> {
    ExpoAlarmModule.cancelAlarm(alarmId);
}

/** Save/Upsert an alarm record in Room DB. */
export async function saveAlarm(data: NativeAlarm): Promise<void> {
    await ExpoAlarmModule.saveAlarm(data);
}

/** Delete an alarm record and cancel its schedule. */
export async function deleteAlarm(alarmId: string): Promise<void> {
    await ExpoAlarmModule.deleteAlarm(alarmId);
}

// ── Dismiss Lifecycle ────────────────────────────────────────────────────────

/** Snooze the currently ringing alarm. */
export async function snoozeAlarm(alarmId: string, snoozeSeconds: number = 5): Promise<void> {
    ExpoAlarmModule.snooze(alarmId, snoozeSeconds);
}

/** Mark the alarm as solved (stops ringing, handles repeat reschedule). */
export async function markSolved(alarmId: string): Promise<void> {
    ExpoAlarmModule.markSolved(alarmId);
}

import { ExpoAlarmModule } from '../../modules/expo-alarm';

const emitter = new EventEmitter(ExpoAlarmModule as any);

/** Test the bridge connectivity. */
export function pingModule(): string {
    return ExpoAlarmModule.ping();
}

/** Map of our native events */
export const AlarmEvents = {
    onFired: (listener: (event: { alarmId: string }) => void): EventSubscription =>
        (emitter as any).addListener('onAlarmFired', listener),
    onSnoozed: (listener: (event: { alarmId: string, nextTriggerAtMillis: number }) => void): EventSubscription =>
        (emitter as any).addListener('onAlarmSnoozed', listener),
    onSolved: (listener: (event: { alarmId: string }) => void): EventSubscription =>
        (emitter as any).addListener('onAlarmSolved', listener),
};

// ── Query ────────────────────────────────────────────────────────────────────

/** Get all alarms from Room. */
export async function listAlarms(): Promise<NativeAlarm[]> {
    return await ExpoAlarmModule.listAlarms();
}

/** Get a single alarm from Room. */
export async function getAlarm(alarmId: string): Promise<NativeAlarm | null> {
    return await ExpoAlarmModule.getAlarm(alarmId);
}

/** Get the current ringing state. */
export function getRingingState(): RingingState {
    const alarmId = ExpoAlarmModule.getCurrentRingingAlarm();
    return {
        ringing: !!alarmId,
        alarmId: alarmId || undefined
    };
}

// ── Capabilities / Permissions ───────────────────────────────────────────────

/** Check Android alarm capabilities. */
export function getCapabilities(): AlarmCapabilities {
    // TODO: ExpoAlarmModule.getCapabilitiesStatus()
    return {
        notificationsGranted: false,
        canScheduleExactAlarms: false,
        canUseFullScreenIntent: false,
        batteryOptimized: true,
    };
}

/** Check Android exact alarm capabilities (Android 12+). */
export function canScheduleExactAlarms(): boolean {
    return ExpoAlarmModule.canScheduleExactAlarms();
}

/** Open system exact alarm permissions screen. */
export function openExactAlarmSettings(): void {
    ExpoAlarmModule.openExactAlarmSettings();
}

/** Open system settings for a specific capability. */
export function openSettingsFor(_capability: CapabilityKey): void {
    // TODO: ExpoAlarmModule.openSettingsFor(capability)
}
