import { requireNativeModule } from 'expo';
import type { NativeAlarm } from '../../../src/alarm/alarmTypes';

interface ExpoAlarmModule {
    listAlarms(): Promise<NativeAlarm[]>;
    getAlarm(alarmId: string): Promise<NativeAlarm | null>;
    scheduleAlarm(alarmId: string, triggerAtMillis: number): void;
    cancelAlarm(alarmId: string): void;
    canScheduleExactAlarms(): boolean;
    openExactAlarmSettings(): void;
    markSolved(alarmId: string): void;
    snooze(alarmId: string, snoozeSeconds: number): void;
    getCurrentRingingAlarm(): string | null;

    saveAlarm(data: any): Promise<void>;
    deleteAlarm(alarmId: string): Promise<void>;

    getPermissionStatus(): any;
    openAppNotificationSettings(): void;
    openAlarmChannelSettings(): void;
    openBatteryOptimizationSettings(): void;
    requestIgnoreBatteryOptimizations(): void;
    ping(): string;
}

export const ExpoAlarmModule = requireNativeModule<ExpoAlarmModule>('ExpoAlarm');
