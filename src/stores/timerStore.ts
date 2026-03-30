/**
 * Timer store (Zustand) — native-authoritative.
 *
 * This store is a MIRROR of native state. It never computes time itself.
 * It receives updates from native events and stores them.
 * A 1-second JS interval re-derives remainingSeconds from endAtEpochMs
 * while status === 'running' for smooth UI updates.
 */
import { create } from 'zustand';
import { TimerPreset } from '../domain/types';
import { generateId } from '../domain/timeUtils';
import { loadTimerPresets, saveTimerPresets } from '../data/alarmRepository';
import * as timerNative from '../timer/timerNative';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

interface TimerStoreState {
    // ── Timer state (from native) ──
    status: TimerStatus;
    presetId: string | null;
    durationSeconds: number;
    remainingSeconds: number;
    endAtEpochMs: number | null;
    label: string | null;

    // ── Preset management (JS-only) ──
    presets: TimerPreset[];
    presetsLoaded: boolean;
    selectedPresetId: string | null;

    // ── Actions ──
    start: () => void;
    pause: () => void;
    resume: () => void;
    reset: () => void;
    selectPreset: (id: string) => void;
    loadPresets: () => Promise<void>;
    addPreset: (label: string, durationSeconds: number) => Promise<void>;
    deletePreset: (id: string) => Promise<void>;
    syncFromNative: () => void;

    // ── Internal helpers (called by event hook) ──
    _handleStarted: (data: any) => void;
    _handlePaused: (data: any) => void;
    _handleResumed: (data: any) => void;
    _handleReset: () => void;
    _handleFinished: (data: any) => void;
    _handleTick: (data: any) => void;
    _handleStateRestored: (data: any) => void;
    _tickFromEndAt: () => void;
}

export const useTimerStore = create<TimerStoreState>((set, get) => ({
    // ── Initial state ──
    status: 'idle',
    presetId: null,
    durationSeconds: 0,
    remainingSeconds: 0,
    endAtEpochMs: null,
    label: null,
    presets: [],
    presetsLoaded: false,
    selectedPresetId: null,

    // ── Actions (user-triggered) ──

    start: () => {
        const { selectedPresetId, presets, status } = get();
        if (status !== 'idle' || !selectedPresetId) return;
        const preset = presets.find(p => p.id === selectedPresetId);
        if (!preset || preset.durationSeconds <= 0) return;
        timerNative.startTimer(selectedPresetId, preset.durationSeconds, preset.label || undefined);
    },

    pause: () => {
        if (get().status !== 'running') return;
        timerNative.pauseTimer();
    },

    resume: () => {
        if (get().status !== 'paused') return;
        timerNative.resumeTimer();
    },

    reset: () => {
        const { status } = get();
        if (status === 'idle') return;
        try {
            timerNative.resetTimer();
        } catch (e) {
            // If native call fails, force store to idle as recovery
            console.warn('[TimerStore] resetTimer failed, forcing idle:', e);
            const { selectedPresetId, presets } = get();
            const preset = presets.find(p => p.id === selectedPresetId);
            set({
                status: 'idle',
                presetId: null,
                endAtEpochMs: null,
                remainingSeconds: preset?.durationSeconds ?? 0,
                durationSeconds: preset?.durationSeconds ?? 0,
            });
        }
    },

    selectPreset: (id: string) => {
        const preset = get().presets.find(p => p.id === id);
        if (!preset) return;
        set({
            selectedPresetId: id,
            durationSeconds: preset.durationSeconds,
            remainingSeconds: preset.durationSeconds,
            label: preset.label || null,
        });
    },

    loadPresets: async () => {
        let presets = await loadTimerPresets();
        if (presets.length === 0) {
            presets = [
                { id: 'def-5', label: 'Quick', durationSeconds: 300 },
                { id: 'def-10', label: 'Short', durationSeconds: 600 },
                { id: 'def-25', label: 'Focus', durationSeconds: 1500 },
                { id: 'def-60', label: 'Long', durationSeconds: 3600 },
            ];
            await saveTimerPresets(presets);
        }
        set({ presets, presetsLoaded: true });

        // Auto-select first preset if nothing selected
        const { selectedPresetId, status } = get();
        if (!selectedPresetId && presets.length > 0 && status === 'idle') {
            get().selectPreset(presets[0].id);
        }
    },

    addPreset: async (label, durationSeconds) => {
        const preset: TimerPreset = { id: generateId(), durationSeconds, label };
        const updated = [...get().presets, preset];
        set({ presets: updated });
        await saveTimerPresets(updated);
    },

    deletePreset: async (id) => {
        const { presetId, status } = get();
        // Block deletion if this preset is actively in use
        if (presetId === id && (status === 'running' || status === 'paused' || status === 'finished')) {
            return; // Caller should have checked; this is a safety net
        }
        const updated = get().presets.filter(p => p.id !== id);
        set({ presets: updated });
        await saveTimerPresets(updated);

        // If deleted preset was selected, select the first remaining one
        if (get().selectedPresetId === id) {
            if (updated.length > 0) {
                get().selectPreset(updated[0].id);
            } else {
                set({ selectedPresetId: null, durationSeconds: 0, remainingSeconds: 0 });
            }
        }
    },

    syncFromNative: () => {
        try {
            const state = timerNative.getTimerState();
            if (state.status !== 'idle') {
                // Active timer — mirror native state
                set({
                    status: state.status as TimerStatus,
                    presetId: state.presetId,
                    durationSeconds: state.durationSeconds,
                    remainingSeconds: state.remainingSeconds,
                    endAtEpochMs: state.endAtEpochMs,
                    label: state.label,
                    selectedPresetId: state.presetId,
                });
            } else {
                // Native says idle — force store to idle (fixes stale state after bg reset)
                const { selectedPresetId, presets } = get();
                const preset = presets.find(p => p.id === selectedPresetId);
                set({
                    status: 'idle',
                    presetId: null,
                    endAtEpochMs: null,
                    remainingSeconds: preset?.durationSeconds ?? 0,
                    durationSeconds: preset?.durationSeconds ?? 0,
                    label: null,
                });
            }
        } catch (e) {
            console.warn('[TimerStore] syncFromNative failed:', e);
        }
    },

    // ── Internal handlers (called by useTimerEvents) ──

    _handleStarted: (data) => {
        set({
            status: 'running',
            presetId: data.presetId,
            durationSeconds: data.durationSeconds,
            endAtEpochMs: data.endAtEpochMs,
            remainingSeconds: data.durationSeconds,
        });
    },

    _handlePaused: (data) => {
        set({
            status: 'paused',
            remainingSeconds: data.remainingSeconds,
            endAtEpochMs: null, // not meaningful while paused
        });
    },

    _handleResumed: (data) => {
        set({
            status: 'running',
            endAtEpochMs: data.endAtEpochMs,
        });
    },

    _handleReset: () => {
        const { selectedPresetId, presets } = get();
        const preset = presets.find(p => p.id === selectedPresetId);
        set({
            status: 'idle',
            presetId: null,
            endAtEpochMs: null,
            remainingSeconds: preset?.durationSeconds ?? 0,
            durationSeconds: preset?.durationSeconds ?? 0,
        });
    },

    _handleFinished: (data) => {
        set({
            status: 'finished',
            remainingSeconds: 0,
        });
    },

    _handleTick: (data) => {
        // Guard: only accept ticks when running (prevents stale ticks after bg reset)
        if (get().status !== 'running') return;
        set({ remainingSeconds: data.remainingSeconds });
    },

    _handleStateRestored: (data) => {
        set({
            status: data.status as TimerStatus,
            presetId: data.presetId,
            durationSeconds: data.durationSeconds,
            remainingSeconds: data.remainingSeconds,
            endAtEpochMs: data.endAtEpochMs,
            label: data.label,
            selectedPresetId: data.presetId,
        });
    },

    _tickFromEndAt: () => {
        const { status, endAtEpochMs } = get();
        if (status === 'running' && endAtEpochMs) {
            const now = Date.now();
            if (endAtEpochMs <= now) {
                // Timer should have finished — don't tick into negatives.
                // Wait for native timerFinished event instead.
                return;
            }
            const remaining = Math.max(0, Math.ceil((endAtEpochMs - now) / 1000));
            set({ remainingSeconds: remaining });
        }
    },
}));
