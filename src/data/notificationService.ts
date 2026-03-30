// STUB — alarm notification scheduling removed. Exported functions retained as no-ops
// so _layout.tsx and other files still compile.

export function isNotifeeAvailable(): boolean {
    return false;
}

export async function requestPermissions(): Promise<boolean> {
    return true;
}

export function configureNotificationHandler(): void {
    // No-op — alarm notification handler removed
}

export async function scheduleAlarmNotification(_alarm: any): Promise<string[]> {
    console.warn('[NotificationService] scheduleAlarmNotification called but alarm system is removed');
    return [];
}

export async function cancelAlarmNotifications(_notificationIds: string[]): Promise<void> {
    // No-op
}
