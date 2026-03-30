// STUB — only timer-preset persistence functions remain.
// Alarm persistence was removed with the legacy alarm system.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alarm, TimerPreset } from '../domain/types';

const TIMER_PRESETS_KEY = 'upnudge_timer_presets';
const ALARMS_KEY = 'upnudge_alarms';

// ── Timer Presets ────────────────────────────────────────────────────────────

export async function loadTimerPresets(): Promise<TimerPreset[]> {
    try {
        const raw = await AsyncStorage.getItem(TIMER_PRESETS_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export async function saveTimerPresets(presets: TimerPreset[]): Promise<void> {
    await AsyncStorage.setItem(TIMER_PRESETS_KEY, JSON.stringify(presets));
}

// ── Alarms (stub — no-op) ────────────────────────────────────────────────────

export async function loadAlarms(): Promise<Alarm[]> {
    return [];
}

export async function saveAlarms(_alarms: Alarm[]): Promise<void> {
    // No-op — alarm persistence removed
}
