import { requireNativeModule } from 'expo';

interface TimerState {
    status: 'idle' | 'running' | 'paused' | 'finished';
    presetId: string | null;
    durationSeconds: number;
    remainingSeconds: number;
    endAtEpochMs: number | null;
    pausedAtEpochMs: number | null;
    accumulatedPausedMs: number;
    label: string | null;
}

interface ExpoTimerModuleInterface {
    startTimer(presetId: string, durationSeconds: number, label?: string): void;
    pauseTimer(): void;
    resumeTimer(): void;
    resetTimer(): void;
    getTimerState(): TimerState;
    isTimerActive(): boolean;
}

export const ExpoTimerModule = requireNativeModule<ExpoTimerModuleInterface>('ExpoTimer');

export type { TimerState };
