import { create } from 'zustand';
import { Alarm, MAX_ALARMS } from '../domain/types';
import { listAlarms, saveAlarm, deleteAlarm, scheduleAlarm, cancelAlarm } from '../alarm/alarmNative';
import { NativeAlarm } from '../alarm/alarmTypes';

interface AlarmState {
    alarms: Alarm[];
    loaded: boolean;
    loadFromStorage: () => Promise<void>;
    addAlarm: (alarm: Omit<Alarm, 'id' | 'notificationIds'>) => Promise<boolean>;
    editAlarm: (id: string, updates: Partial<Omit<Alarm, 'id' | 'notificationIds'>>) => Promise<void>;
    deleteAlarm: (id: string) => Promise<void>;
    toggleAlarm: (id: string) => Promise<void>;
}

/**
 * Converts NativeAlarm (from Room) to App Alarm type.
 */
function fromNative(n: NativeAlarm): Alarm {
    return {
        id: n.alarmId,
        hour: new Date(n.triggerAtMillis).getHours(),
        minute: new Date(n.triggerAtMillis).getMinutes(),
        enabled: n.enabled,
        repeatDays: n.repeatRule ? JSON.parse(n.repeatRule) : [],
        label: n.label || '',
        snoozeAllowed: true, // assumption
        soundUri: n.soundUri || undefined,
        soundName: n.soundUri ? n.soundUri.split('/').pop() : undefined,
        notificationIds: []
    };
}

/**
 * Converts App Alarm to NativeAlarm (for Room).
 */
function toNative(a: Partial<Alarm>, id: string): NativeAlarm {
    // We need a stable trigger time. If only hour/min provided, we calculate next instance.
    const now = new Date();
    const trigger = new Date();
    trigger.setHours(a.hour ?? 7, a.minute ?? 0, 0, 0);
    if (trigger <= now) trigger.setDate(trigger.getDate() + 1);

    return {
        alarmId: id,
        enabled: a.enabled ?? true,
        triggerAtMillis: trigger.getTime(),
        repeatRule: a.repeatDays ? JSON.stringify(a.repeatDays) : '[]',
        soundUri: a.soundUri || null,
        volume: 1.0,
        snoozeSeconds: 300,
        label: a.label || null,
        puzzleConfig: null,
        createdAtMillis: Date.now(),
        updatedAtMillis: Date.now()
    };
}

export const useAlarmStore = create<AlarmState>((set, get) => ({
    alarms: [],
    loaded: false,

    loadFromStorage: async () => {
        try {
            const nativeAlarms = await listAlarms();
            set({ alarms: nativeAlarms.map(fromNative), loaded: true });
        } catch (error) {
            console.error('[AlarmStore] Failed to load alarms:', error);
            set({ loaded: true });
        }
    },

    addAlarm: async (data) => {
        const id = Math.random().toString(36).substring(7);
        const native = toNative(data, id);

        try {
            await saveAlarm(native);
            if (native.enabled) {
                await scheduleAlarm(id, native.triggerAtMillis);
            }
            await get().loadFromStorage();
            return true;
        } catch (error) {
            console.error('[AlarmStore] Failed to add alarm:', error);
            return false;
        }
    },

    editAlarm: async (id, updates) => {
        const current = get().alarms.find(a => a.id === id);
        if (!current) return;

        const updated = { ...current, ...updates };
        const native = toNative(updated, id);

        try {
            await saveAlarm(native);
            if (native.enabled) {
                await scheduleAlarm(id, native.triggerAtMillis);
            } else {
                await cancelAlarm(id);
            }
            await get().loadFromStorage();
        } catch (error) {
            console.error('[AlarmStore] Failed to edit alarm:', error);
        }
    },

    deleteAlarm: async (id) => {
        try {
            await deleteAlarm(id);
            await get().loadFromStorage();
        } catch (error) {
            console.error('[AlarmStore] Failed to delete alarm:', error);
        }
    },

    toggleAlarm: async (id) => {
        const alarm = get().alarms.find(a => a.id === id);
        if (!alarm) return;
        await get().editAlarm(id, { enabled: !alarm.enabled });
    },
}));
