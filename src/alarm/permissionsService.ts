import { ExpoAlarmModule } from '../../modules/expo-alarm';
import notifee, { AuthorizationStatus } from '@notifee/react-native';

export interface PermissionDetail {
    supported: boolean;
    granted?: boolean;
    allowed?: boolean;
    available?: boolean;
    ignoring?: boolean;
    enabled?: boolean;
}

export interface PermissionStatusMap {
    notifications: { supported: boolean; granted: boolean };
    exactAlarms: { supported: boolean; granted: boolean };
    fullScreenIntent: { supported: boolean; granted: boolean };
    batteryOptimizations: { supported: boolean; granted: boolean };
    dnd: { supported: boolean; enabled: boolean };
}

/**
 * Get the real-time status of all alarm-critical OS permissions and capabilities.
 */
export async function getPermissionStatus(): Promise<PermissionStatusMap> {
    return await ExpoAlarmModule.getPermissionStatus();
}

/**
 * Requests POST_NOTIFICATIONS runtime permission on Android 13+.
 * Uses Notifee as it's already integrated.
 * Returns true if granted.
 */
export async function requestNotificationsPermission(): Promise<boolean> {
    const settings = await notifee.requestPermission();
    return settings.authorizationStatus === AuthorizationStatus.AUTHORIZED;
}

// ── OS Settings Navigators ──────────────────────────────────────────────

export function openAppNotificationSettings(): void {
    ExpoAlarmModule.openAppNotificationSettings();
}

export function openAlarmChannelSettings(): void {
    ExpoAlarmModule.openAlarmChannelSettings();
}

export function openExactAlarmSettings(): void {
    ExpoAlarmModule.openExactAlarmSettings();
}

export function openBatteryOptimizationSettings(): void {
    ExpoAlarmModule.openBatteryOptimizationSettings();
}

export function requestIgnoreBatteryOptimizations(): void {
    ExpoAlarmModule.requestIgnoreBatteryOptimizations();
}
