import React, { useState, useMemo } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { Text, Switch, FAB, IconButton } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { useAlarmStore } from '../../src/stores/alarmStore';
import { useSettingsStore } from '../../src/stores/settingsStore';
import { formatTime } from '../../src/domain/timeUtils';
import { DAY_LABELS, MAX_ALARMS } from '../../src/domain/types';
import PaywallModal from '../../src/ui/components/PaywallModal';
import { useAppTheme, spacing } from '../../src/ui/theme';
import PermissionRequiredModal from '../../src/components/PermissionRequiredModal';
import { assertCanScheduleAlarms, MissingPermissionType } from '../../src/alarm/permissionGuard';

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function ordinal(n: number): string {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export default function AlarmsScreen() {
    const router = useRouter();
    const { alarms, loaded, loadFromStorage, deleteAlarm, toggleAlarm } = useAlarmStore();
    const [paywallVisible, setPaywallVisible] = useState(false);
    const { colors } = useAppTheme();
    const use24Hour = useSettingsStore((s) => s.use24Hour);

    // Permission state
    const [missingPermission, setMissingPermission] = useState<MissingPermissionType | null>(null);
    const pendingAction = React.useRef<(() => void) | null>(null);

    useFocusEffect(
        useCallback(() => {
            loadFromStorage();
        }, [loadFromStorage])
    );

    const handleAddAlarm = async () => {
        if (alarms.length >= MAX_ALARMS) {
            setPaywallVisible(true);
            return;
        }

        const missing = await assertCanScheduleAlarms();
        if (missing) {
            pendingAction.current = () => router.push('/alarm-form');
            setMissingPermission(missing);
            return;
        }

        router.push('/alarm-form');
    };

    const handleEditAlarm = (id: string) => {
        router.push({ pathname: '/alarm-form', params: { id } });
    };

    const handleDeleteAlarm = (id: string, label: string) => {
        Alert.alert(
            'Delete Alarm',
            `Delete "${label || 'Alarm'}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => deleteAlarm(id) },
            ]
        );
    };

    const renderRepeatLabel = (days: number[]) => {
        if (days.length === 0) return 'Once';
        if (days.length === 7) return 'Everyday';
        if (days.length === 5 && [2, 3, 4, 5, 6].every((d) => days.includes(d))) return 'Monday to Friday';
        return days.map((d) => DAY_LABELS[d - 1]).join(', '); // DAY_OF_WEEK is 1-indexed (Sun=1)
    };

    /* ── Compute next alarm ── */
    const nextAlarm = useMemo(() => {
        const now = new Date();
        const enabledAlarms = alarms.filter((a) => a.enabled);
        if (enabledAlarms.length === 0) return null;

        let closestTime: Date | null = null;
        let closestAlarm: (typeof enabledAlarms)[0] | null = null;

        for (const alarm of enabledAlarms) {
            // Calculate next trigger time based on hour/minute
            const candidate = new Date();
            candidate.setHours(alarm.hour, alarm.minute, 0, 0);

            if (alarm.repeatDays.length === 0) {
                // One-time alarm
                if (candidate <= now) candidate.setDate(candidate.getDate() + 1);
            } else {
                // Repeating alarm logic
                let daysUntil = 0;
                while (daysUntil < 8) {
                    const testDay = (now.getDay() + daysUntil) % 7;
                    // Our store uses 0=Sun per fromNative mapping
                    if (alarm.repeatDays.includes(testDay)) {
                        const testDate = new Date(candidate);
                        testDate.setDate(testDate.getDate() + daysUntil);
                        if (testDate > now) {
                            candidate.setTime(testDate.getTime());
                            break;
                        }
                    }
                    daysUntil++;
                }
            }

            if (!closestTime || candidate < closestTime) {
                closestTime = candidate;
                closestAlarm = alarm;
            }
        }

        if (!closestTime || !closestAlarm) return null;

        // Time remaining
        const diffMs = closestTime.getTime() - now.getTime();
        const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

        let remaining: string;
        if (diffHrs >= 24) {
            const days = Math.floor(diffHrs / 24);
            const hrs = diffHrs % 24;
            remaining = `Next in ${days} day${days > 1 ? 's' : ''} ${hrs} hour${hrs !== 1 ? 's' : ''}`;
        } else if (diffHrs > 0) {
            remaining = `Next in ${diffHrs} hour${diffHrs !== 1 ? 's' : ''} ${diffMins} minute${diffMins !== 1 ? 's' : ''}`;
        } else {
            remaining = `Next in ${diffMins} minute${diffMins !== 1 ? 's' : ''}`;
        }

        const detail = `${DAY_SHORT[closestTime.getDay()]}, ${MONTH_SHORT[closestTime.getMonth()]} ${ordinal(closestTime.getDate())}, ${formatTime(closestAlarm.hour, closestAlarm.minute, use24Hour)}`;

        return { remaining, detail };
    }, [alarms, use24Hour]);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <Text style={[styles.title, { color: colors.onBackground }]}>Alarm</Text>
                    <Text style={[styles.brand, { color: colors.primary }]}>UpNudge</Text>
                </View>

                {/* Next Alarm Info */}
                {nextAlarm && (
                    <View style={styles.nextAlarmWrap}>
                        <Text style={[styles.nextAlarmMain, { color: colors.onBackground }]}>
                            {nextAlarm.remaining}
                        </Text>
                        <Text style={[styles.nextAlarmSub, { color: colors.onSurfaceVariant }]}>
                            {nextAlarm.detail}
                        </Text>
                    </View>
                )}

                {/* Alarm Cards */}
                {alarms.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>⏰</Text>
                        <Text style={[styles.emptyTitle, { color: colors.onSurface }]}>No alarms yet</Text>
                        <Text style={[styles.emptyBody, { color: colors.onSurfaceVariant }]}>
                            Tap + to create your first alarm
                        </Text>
                    </View>
                ) : (
                    <View style={styles.list}>
                        {alarms.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                style={[
                                    styles.alarmCard,
                                    {
                                        backgroundColor: colors.surface,
                                        borderColor: item.enabled ? colors.primary : colors.outline,
                                        borderWidth: item.enabled ? 1.5 : 1,
                                    },
                                ]}
                                onPress={() => handleEditAlarm(item.id)}
                                activeOpacity={0.7}
                            >
                                {/* Top row */}
                                <View style={styles.cardTop}>
                                    <View style={styles.scheduleRow}>
                                        <View style={[styles.dot, { backgroundColor: item.enabled ? colors.primary : colors.onSurfaceVariant }]} />
                                        <Text style={[styles.scheduleText, { color: item.enabled ? colors.primary : colors.onSurfaceVariant }]}>
                                            {renderRepeatLabel(item.repeatDays)}
                                        </Text>
                                    </View>
                                    <Switch
                                        value={item.enabled}
                                        onValueChange={async (val) => {
                                            if (val) {
                                                const missing = await assertCanScheduleAlarms();
                                                if (missing) {
                                                    pendingAction.current = () => toggleAlarm(item.id);
                                                    setMissingPermission(missing);
                                                    return;
                                                }
                                            }
                                            toggleAlarm(item.id);
                                        }}
                                        color={colors.primary}
                                    />
                                </View>

                                {/* Time */}
                                <Text style={[styles.alarmTime, { color: colors.onSurface, opacity: item.enabled ? 1 : 0.4 }]}>
                                    {formatTime(item.hour, item.minute, use24Hour)}
                                </Text>

                                {/* Bottom row */}
                                <View style={styles.cardBottom}>
                                    <Text style={[styles.alarmLabel, { color: colors.onSurfaceVariant }]}>
                                        {item.label || 'Alarm'}
                                    </Text>
                                    <IconButton
                                        icon="trash-can-outline"
                                        iconColor={colors.onSurfaceVariant}
                                        size={20}
                                        onPress={() => handleDeleteAlarm(item.id, item.label || 'Alarm')}
                                        style={styles.deleteIcon}
                                    />
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </ScrollView>

            <FAB icon="plus" style={[styles.fab, { backgroundColor: colors.primary }]} onPress={handleAddAlarm} color={colors.onPrimary} customSize={56} />
            <PaywallModal visible={paywallVisible} onDismiss={() => setPaywallVisible(false)} />

            <PermissionRequiredModal
                visible={missingPermission !== null}
                missingType={missingPermission}
                onDismiss={() => {
                    setMissingPermission(null);
                    pendingAction.current = null;
                }}
                onResolved={() => {
                    setMissingPermission(null);
                    if (pendingAction.current) {
                        pendingAction.current();
                        pendingAction.current = null;
                    }
                }}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: {
        paddingBottom: 100,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: spacing.md,
    },
    title: { fontSize: 34, fontWeight: '700', letterSpacing: -0.5 },
    brand: { fontSize: 15, fontWeight: '700' },

    nextAlarmWrap: {
        paddingHorizontal: spacing.lg,
        alignItems: 'center',
        marginTop: spacing.lg,
        marginBottom: spacing.xl,
    },
    nextAlarmMain: {
        fontSize: 26,
        fontWeight: '700',
        textAlign: 'center',
    },
    nextAlarmSub: {
        fontSize: 16,
        fontWeight: '400',
        marginTop: 4,
        textAlign: 'center',
    },

    /* ── Alarm List ── */
    fab: { position: 'absolute', bottom: 24, right: 24, borderRadius: 28 },
    list: { paddingHorizontal: spacing.lg, gap: spacing.md },
    alarmCard: {
        borderRadius: 16,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: spacing.sm,
    },
    cardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    scheduleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    dot: { width: 7, height: 7, borderRadius: 4 },
    scheduleText: { fontSize: 13, fontWeight: '500' },
    alarmTime: {
        fontSize: 42,
        fontWeight: '600',
        fontVariant: ['tabular-nums'],
        marginTop: 2,
        letterSpacing: -1,
    },
    cardBottom: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    alarmLabel: { fontSize: 14, fontWeight: '400' },
    deleteIcon: { margin: 0 },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: 120 },
    emptyIcon: { fontSize: 64, marginBottom: spacing.md },
    emptyTitle: { fontSize: 22, fontWeight: '700', marginBottom: spacing.sm },
    emptyBody: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
});
