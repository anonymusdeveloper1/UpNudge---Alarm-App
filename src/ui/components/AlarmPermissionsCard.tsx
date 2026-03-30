import React, { useEffect, useRef, useState } from 'react';
import {
    AppState,
    AppStateStatus,
    Linking,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppTheme, spacing } from '../theme';
import { isNotifeeAvailable } from '../../data/notificationService';

let notifee: any = null;
try { notifee = require('@notifee/react-native').default; } catch { }

const OVERLAY_GRANTED_KEY = 'upnudge_overlay_granted';

interface PermissionItem {
    key: string;
    icon: string;
    title: string;
    subtitle: string;
    check: () => Promise<boolean>;
    onOpen: () => Promise<void>; // always opens settings (Fix or Change)
}

export default function AlarmPermissionsCard() {
    const { colors } = useAppTheme();
    const [statuses, setStatuses] = useState<Record<string, boolean | null>>({});
    const appState = useRef(AppState.currentState);
    // Track if user pressed Fix on overlay specifically
    const overlayFixPressed = useRef(false);

    if (!isNotifeeAvailable()) return null;

    const permissions: PermissionItem[] = [
        {
            key: 'notifications',
            icon: 'bell-outline',
            title: 'Notifications',
            subtitle: 'Required to schedule alarms',
            check: async () => {
                try {
                    const s = await notifee?.getNotificationSettings?.();
                    return (s?.authorizationStatus ?? 0) >= 1;
                } catch { return false; }
            },
            onOpen: async () => {
                try { await notifee?.requestPermission?.(); }
                catch { Linking.openSettings(); }
            },
        },
        {
            key: 'exactAlarm',
            icon: 'alarm-check',
            title: 'Alarms & Reminders',
            subtitle: 'Required to fire alarm at exact time',
            check: async () => {
                try { return await notifee?.isAlarmPermissionGranted?.() ?? true; }
                catch { return true; }
            },
            onOpen: async () => {
                try { await notifee?.openAlarmPermissionSettings?.(); }
                catch { Linking.openSettings(); }
            },
        },
        {
            key: 'overlay',
            icon: 'monitor-lock',
            title: 'Display Over Other Apps',
            subtitle: 'Required to show alarm over lock screen',
            check: async () => {
                const stored = await AsyncStorage.getItem(OVERLAY_GRANTED_KEY);
                return stored === 'true';
            },
            onOpen: async () => {
                // Mark that Fix was pressed so AppState knows to update on return
                overlayFixPressed.current = true;
                try {
                    await Linking.sendIntent(
                        'android.settings.action.MANAGE_OVERLAY_PERMISSION',
                        [{ key: 'package', value: 'com.appnudge.app' }]
                    );
                } catch { Linking.openSettings(); }
            },
        },
    ];

    const refresh = async () => {
        const results: Record<string, boolean | null> = {};
        for (const p of permissions) {
            results[p.key] = await p.check();
        }
        setStatuses(results);
    };

    // Auto-refresh when returning from Android settings
    useEffect(() => {
        const sub = AppState.addEventListener('change', async (next: AppStateStatus) => {
            if (appState.current.match(/inactive|background/) && next === 'active') {
                // Only update overlay if user specifically pressed Fix for it
                if (overlayFixPressed.current) {
                    await AsyncStorage.setItem(OVERLAY_GRANTED_KEY, 'true');
                    overlayFixPressed.current = false;
                }
                refresh();
            }
            appState.current = next;
        });
        return () => sub.remove();
    }, []);

    useEffect(() => { refresh(); }, []);

    return (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
            {permissions.map((item, index) => {
                const granted = statuses[item.key] ?? null;
                const isLast = index === permissions.length - 1;

                return (
                    <View key={item.key}>
                        <TouchableOpacity
                            style={styles.row}
                            onPress={item.onOpen}  // always tappable
                            activeOpacity={0.7}
                        >
                            <View style={styles.rowLeft}>
                                <View style={[
                                    styles.iconWrap,
                                    {
                                        backgroundColor:
                                            granted === true ? '#1a3a2a'
                                                : granted === false ? '#3a1a1a'
                                                    : colors.surfaceVariant,
                                    },
                                ]}>
                                    <MaterialCommunityIcons
                                        name={item.icon as any}
                                        size={20}
                                        color={
                                            granted === true ? '#69F0AE'
                                                : granted === false ? colors.error
                                                    : colors.onSurfaceVariant
                                        }
                                    />
                                </View>
                                <View style={styles.rowText}>
                                    <Text style={[styles.rowTitle, { color: colors.onSurface }]}>
                                        {item.title}
                                    </Text>
                                    <Text style={[styles.rowSubtitle, { color: colors.onSurfaceVariant }]}>
                                        {item.subtitle}
                                    </Text>
                                </View>
                            </View>

                            {granted === true ? (
                                // Granted — show checkmark + chevron so user knows it's still tappable
                                <View style={styles.grantedRow}>
                                    <MaterialCommunityIcons name="check-circle" size={20} color="#69F0AE" />
                                    <MaterialCommunityIcons name="chevron-right" size={18} color={colors.onSurfaceVariant} />
                                </View>
                            ) : granted === false ? (
                                <View style={[styles.fixButton, { backgroundColor: colors.primary }]}>
                                    <Text style={styles.fixButtonText}>Fix</Text>
                                </View>
                            ) : (
                                <MaterialCommunityIcons name="dots-horizontal" size={22} color={colors.onSurfaceVariant} />
                            )}
                        </TouchableOpacity>

                        {!isLast && (
                            <View style={[styles.divider, { backgroundColor: colors.outline }]} />
                        )}
                    </View>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    card: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: spacing.md,
    },
    rowLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: spacing.md },
    iconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    rowText: { flex: 1 },
    rowTitle: { fontSize: 15, fontWeight: '600' },
    rowSubtitle: { fontSize: 12, marginTop: 1 },
    grantedRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    fixButton: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
    fixButtonText: { color: '#fff', fontSize: 13, fontWeight: '700' },
    divider: { height: 1, marginLeft: 56 + spacing.md },
});
