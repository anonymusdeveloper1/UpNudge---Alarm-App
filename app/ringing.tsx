import React, { useEffect, useState } from 'react';
import { View, StyleSheet, BackHandler } from 'react-native';
import { Text } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import PuzzleCard from '../src/ui/components/PuzzleCard';
import { startAlarmSound, stopAlarmSound } from '../src/data/soundService';
import { useAlarmStore } from '../src/stores/alarmStore';
import { formatTime } from '../src/domain/timeUtils';
import { useAppTheme, spacing } from '../src/ui/theme';

export default function RingingScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ alarmId?: string; label?: string }>();
    const alarms = useAlarmStore((s) => s.alarms);
    const toggleAlarm = useAlarmStore((s) => s.toggleAlarm);
    const { colors } = useAppTheme();

    const alarm = alarms.find((a) => a.id === params.alarmId);
    const displayTime = alarm
        ? formatTime(alarm.hour, alarm.minute)
        : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const displayLabel = alarm?.label || params.label || 'Alarm';

    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        activateKeepAwakeAsync();
        startAlarmSound(alarm?.soundUri);
        const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
        return () => { deactivateKeepAwake(); stopAlarmSound(); subscription.remove(); };
    }, []);

    const handlePuzzleSuccess = async () => {
        setDismissed(true);
        await stopAlarmSound();
        if (alarm && alarm.repeatDays.length === 0) await toggleAlarm(alarm.id);
        setTimeout(() => { router.canGoBack() ? router.back() : router.replace('/'); }, 1200);
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.topSection}>
                <Text style={[styles.ringingLabel, { color: colors.error }]}>⏰ ALARM</Text>
                <Text style={[styles.time, { color: colors.onSurface }]}>{displayTime}</Text>
                <Text style={[styles.label, { color: colors.onSurfaceVariant }]}>{displayLabel}</Text>
            </View>

            {dismissed ? (
                <View style={styles.dismissedContainer}>
                    <Text style={styles.dismissedEmoji}>😊</Text>
                    <Text style={styles.dismissedText}>Alarm dismissed!</Text>
                    <Text style={[styles.dismissedSub, { color: colors.onSurfaceVariant }]}>Good job! Have a great day.</Text>
                </View>
            ) : (
                <View style={styles.puzzleSection}>
                    <PuzzleCard onSuccess={handlePuzzleSuccess} />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center' },
    topSection: { alignItems: 'center', paddingTop: spacing.xxl, paddingBottom: spacing.lg },
    ringingLabel: { fontSize: 14, fontWeight: '700', letterSpacing: 4, marginBottom: spacing.sm },
    time: { fontSize: 72, fontWeight: '800', fontVariant: ['tabular-nums'] },
    label: { fontSize: 20, marginTop: spacing.xs },
    puzzleSection: { flex: 1, justifyContent: 'center' },
    dismissedContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    dismissedEmoji: { fontSize: 64, marginBottom: spacing.md },
    dismissedText: { fontSize: 28, fontWeight: '700', color: '#69F0AE', marginBottom: spacing.sm },
    dismissedSub: { fontSize: 16 },
});
