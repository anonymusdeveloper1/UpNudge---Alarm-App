import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Button, useTheme, Divider } from 'react-native-paper';
import { useFocusEffect } from 'expo-router';
import {
    getPermissionStatus,
    PermissionStatusMap,
    requestNotificationsPermission,
    openAppNotificationSettings,
    openAlarmChannelSettings,
    openExactAlarmSettings,
    openBatteryOptimizationSettings,
    requestIgnoreBatteryOptimizations
} from '../src/alarm/permissionsService';

export default function PermissionsScreen() {
    const theme = useTheme();
    const [status, setStatus] = useState<PermissionStatusMap | null>(null);
    const [loading, setLoading] = useState(true);

    const checkStatuses = async () => {
        setLoading(true);
        const s = await getPermissionStatus();
        setStatus(s);
        setLoading(false);
    };

    useFocusEffect(
        useCallback(() => {
            checkStatuses();
        }, [])
    );

    if (!status) {
        return <View style={styles.container}><Text>Loading Diagnostic Data...</Text></View>;
    }

    const isMissingCritical =
        (status.notifications.supported && !status.notifications.granted) ||
        (status.exactAlarms.supported && !status.exactAlarms.granted);

    const isMissingWarning =
        (status.batteryOptimizations.supported && !status.batteryOptimizations.granted);

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.header}>Diagnostic Requirements</Text>

            <Card style={[styles.statusCard, { borderColor: isMissingCritical ? theme.colors.error : (isMissingWarning ? '#f39c12' : '#2ecc71') }]}>
                <Card.Content>
                    <Text variant="titleMedium" style={{ color: isMissingCritical ? theme.colors.error : '#2ecc71', fontWeight: 'bold' }}>
                        {isMissingCritical
                            ? "CRITICAL PERMISSIONS MISSING"
                            : (isMissingWarning ? "ALARM RELIABILITY AT RISK" : "SYSTEM FULLY OPERATIONAL")}
                    </Text>
                    {isMissingCritical && <Text style={{ marginTop: 8 }}>Alarms will absolutely fail to ring unless critical permissions below are granted.</Text>}
                </Card.Content>
            </Card>

            {/* Notifications */}
            {status.notifications.supported && (
                <PermissionItem
                    title="System Notifications"
                    description="Crucial for dropping down the alarm interface immediately when an alarm rings."
                    granted={status.notifications.granted}
                    onPressAction={async () => {
                        const granted = await requestNotificationsPermission();
                        if (!granted) {
                            openAppNotificationSettings();
                        }
                        checkStatuses();
                    }}
                    actionLabel={status.notifications.granted ? "MANAGE" : "GRANT OR ENABLE"}
                    severity="critical"
                />
            )}

            {/* Exact Alarms */}
            {status.exactAlarms.supported && (
                <PermissionItem
                    title="Exact Alarm Scheduling"
                    description="Android 14 explicitly blocks applications from firing alarms exactly on time to save battery."
                    granted={status.exactAlarms.granted}
                    onPressAction={() => {
                        openExactAlarmSettings();
                    }}
                    actionLabel={status.exactAlarms.granted ? "MANAGE" : "ALLOW IN SETTINGS"}
                    severity="critical"
                />
            )}

            {/* Battery Optimizations */}
            <PermissionItem
                title="Battery Optimization Override"
                description="Aggressive OEM battery savers (like Samsung/Xiaomi) will brutally murder the background alarm process."
                granted={status.batteryOptimizations.granted}
                onPressAction={async () => {
                    requestIgnoreBatteryOptimizations();
                }}
                actionLabel={status.batteryOptimizations.granted ? "MANAGE" : "OVERRIDE"}
                severity="warning"
            />

            {/* Full Screen Intents */}
            <PermissionItem
                title="Lock Screen Takeover"
                description="Allows the app to instantly turn on your screen and display the puzzle when your phone is locked."
                granted={status.fullScreenIntent.granted}
                onPressAction={() => {
                    openAlarmChannelSettings();
                }}
                actionLabel={status.fullScreenIntent.granted ? "MANAGE" : "ENABLE FOR CHANNEL"}
                severity="warning"
            />

            <Button mode="text" onPress={checkStatuses} style={{ marginTop: 20 }}>
                REFRESH STATUSES
            </Button>
        </ScrollView>
    );
}

function PermissionItem({ title, description, granted, onPressAction, actionLabel, severity }: any) {
    const theme = useTheme();
    const color = granted ? '#2ecc71' : (severity === 'critical' ? theme.colors.error : '#f39c12');
    return (
        <Card style={styles.card}>
            <Card.Content>
                <View style={styles.row}>
                    <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>{title}</Text>
                    <Text style={{ color, fontWeight: 'bold' }}>{granted ? "GRANTED" : "DENIED"}</Text>
                </View>
                <Divider style={{ marginVertical: 8 }} />
                <Text variant="bodySmall" style={{ color: '#aaa', marginBottom: 16 }}>{description}</Text>
                <Button
                    mode={granted ? "outlined" : "contained"}
                    buttonColor={!granted ? color : undefined}
                    onPress={onPressAction}
                >
                    {actionLabel}
                </Button>
            </Card.Content>
        </Card>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    content: { padding: 16, paddingBottom: 40 },
    header: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 20 },
    statusCard: { marginBottom: 24, backgroundColor: '#1E1E1E', borderWidth: 1 },
    card: { marginBottom: 12, backgroundColor: '#1E1E1E' },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }
});
