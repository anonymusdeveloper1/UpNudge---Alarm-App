/**
 * Thin wrapper around the ExpoTimer native module.
 * All timing is native-authoritative — this module only forwards commands.
 */
import { ExpoTimerModule, TimerState } from '../../modules/expo-timer';

// ── Commands ──

export function startTimer(presetId: string, durationSeconds: number, label?: string): void {
    ExpoTimerModule.startTimer(presetId, durationSeconds, label);
}

export function pauseTimer(): void {
    ExpoTimerModule.pauseTimer();
}

export function resumeTimer(): void {
    ExpoTimerModule.resumeTimer();
}

export function resetTimer(): void {
    ExpoTimerModule.resetTimer();
}

// ── Queries ──

export function getTimerState(): TimerState {
    return ExpoTimerModule.getTimerState();
}

export function isTimerActive(): boolean {
    return ExpoTimerModule.isTimerActive();
}

// ── Event Subscription ──
// Using the same pattern as the existing alarm module

export type TimerEventName =
    | 'timerStarted'
    | 'timerPaused'
    | 'timerResumed'
    | 'timerReset'
    | 'timerFinished'
    | 'timerTick'
    | 'timerStateRestored';

export interface TimerSubscription {
    remove: () => void;
}

export function addTimerListener(eventName: TimerEventName, listener: (data: any) => void): TimerSubscription {
    return (ExpoTimerModule as any).addListener(eventName, listener);
}

export type { TimerState };
