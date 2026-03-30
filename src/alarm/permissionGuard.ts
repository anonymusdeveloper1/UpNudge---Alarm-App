import { getPermissionStatus, requestNotificationsPermission, openExactAlarmSettings, openAppNotificationSettings } from './permissionsService';

export type MissingPermissionType = 'NOTIFICATIONS' | 'EXACT_ALARMS';

/**
 * Validates whether the OS is ready to legitimately schedule and ring an alarm.
 * Returns the CRITICAL missing permission type, or `null` if the action is approved.
 */
export async function assertCanScheduleAlarms(): Promise<MissingPermissionType | null> {
    const status = await getPermissionStatus();

    // 1. Check Notifications (Android 13+)
    if (status.notifications.supported && !status.notifications.granted) {
        return 'NOTIFICATIONS';
    }

    // 2. Check Exact Alarms (Android 12+)
    if (status.exactAlarms.supported && !status.exactAlarms.granted) {
        return 'EXACT_ALARMS';
    }

    return null;
}

/**
 * Handles the direct resolution of a missing permission request.
 * Returns true if the user successfully granted it synchronously,
 * or false if they were redirected to settings (meaning we must re-check later).
 */
export async function resolvePermission(type: MissingPermissionType): Promise<boolean> {
    if (type === 'NOTIFICATIONS') {
        const granted = await requestNotificationsPermission();
        if (!granted) {
            openAppNotificationSettings();
        }
        return granted;
    }

    if (type === 'EXACT_ALARMS') {
        openExactAlarmSettings();
        return false; // Will need to resume/re-check on app foreground
    }

    return false;
}
