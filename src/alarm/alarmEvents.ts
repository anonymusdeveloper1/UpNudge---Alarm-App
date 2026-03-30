/**
 * UpNudge Alarm System — JS Event Listeners
 *
 * Subscribes to native events emitted by AlarmForegroundService:
 *   - onAlarmFired   → alarm started ringing
 *   - onAlarmSnoozed → user hit snooze
 *   - onAlarmSolved  → user solved puzzle
 *
 * TODO: Wire to ExpoAlarmModule.addListener() once events are declared.
 */

import type { AlarmFiredEvent, AlarmSnoozedEvent, AlarmSolvedEvent } from './alarmTypes';

// ── Event name constants (must match AlarmConstants.kt) ──────────────────────

export const ALARM_EVENT = {
    FIRED: 'onAlarmFired',
    SNOOZED: 'onAlarmSnoozed',
    SOLVED: 'onAlarmSolved',
} as const;

// ── Listener setup (placeholder) ─────────────────────────────────────────────

type Unsubscribe = () => void;

/** Listen for alarm fired events. */
export function onAlarmFired(_callback: (event: AlarmFiredEvent) => void): Unsubscribe {
    // TODO: return ExpoAlarmModule.addListener(ALARM_EVENT.FIRED, callback)
    return () => { };
}

/** Listen for alarm snoozed events. */
export function onAlarmSnoozed(_callback: (event: AlarmSnoozedEvent) => void): Unsubscribe {
    // TODO: return ExpoAlarmModule.addListener(ALARM_EVENT.SNOOZED, callback)
    return () => { };
}

/** Listen for alarm solved events. */
export function onAlarmSolved(_callback: (event: AlarmSolvedEvent) => void): Unsubscribe {
    // TODO: return ExpoAlarmModule.addListener(ALARM_EVENT.SOLVED, callback)
    return () => { };
}
