import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, Divider, Switch, Card } from 'react-native-paper';
import {
    scheduleAlarm,
    cancelAlarm,
    canScheduleExactAlarms,
    openExactAlarmSettings,
    getRingingState,
    AlarmEvents
} from '../src/alarm/alarmNative';

export default function AlarmDebugScreen() {
    const [exactAllowed, setExactAllowed] = useState(false);
    const [ringingStatus, setRingingStatus] = useState<string>("Silent");
    const [logs, setLogs] = useState<string[]>([]);

    const addLog = (msg: string) => setLogs(prev => [msg, ...prev].slice(0, 10));

    useEffect(() => {
        setExactAllowed(canScheduleExactAlarms());

        // Subscribe to Native Event Emitter telemetry
        const subFired = AlarmEvents.onFired((e) => addLog(`[Native] Fired: ${e.alarmId}`));
        const subSnooze = AlarmEvents.onSnoozed((e) => addLog(`[Native] Snoozed: ${e.alarmId} -> Next: ${new Date(e.nextTriggerAtMillis).toLocaleTimeString()}`));
        const subSolve = AlarmEvents.onSolved((e) => addLog(`[Native] Solved: ${e.alarmId}`));

        return () => {
            subFired.remove();
            subSnooze.remove();
            subSolve.remove();
        };
    }, []);

    const fireIn = async (seconds: number) => {
        if (!exactAllowed) {
            addLog("ERR: Exact alarms disabled.");
            return;
        }
        const id = `debug_${Math.floor(Math.random() * 100)}`;
        const triggerMs = Date.now() + (seconds * 1000);
        await scheduleAlarm(id, triggerMs);
        addLog(`Scheduled ${id} for ${seconds}s from now`);
    };

    const checkRinging = () => {
        const state = getRingingState();
        setRingingStatus(state.ringing ? `Ringing: ${state.alarmId}` : "Silent");
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.title}>Engine Diagnostics</Text>

            <Card style={styles.card}>
                <Card.Content>
                    <Text style={styles.sectionHeader}>Capabilities</Text>
                    <View style={styles.row}>
                        <Text style={styles.label}>Exact Alarms (Android 12+):</Text>
                        <Switch value={exactAllowed} disabled />
                    </View>
                    {!exactAllowed && (
                        <Button mode="outlined" onPress={openExactAlarmSettings} style={{ marginTop: 10 }}>
                            GRANT IN SETTINGS
                        </Button>
                    )}
                </Card.Content>
            </Card>

            <Card style={styles.card}>
                <Card.Content>
                    <Text style={styles.sectionHeader}>Test Payload</Text>
                    <View style={styles.buttonRow}>
                        <Button mode="contained" onPress={() => fireIn(5)}>In 5s</Button>
                        <Button mode="contained" onPress={() => fireIn(10)}>In 10s</Button>
                        <Button mode="contained" onPress={() => fireIn(60)}>In 60s</Button>
                    </View>
                    <Text style={{ marginTop: 10, fontSize: 12, color: 'gray' }}>
                        *After scheduling, immediately force-kill the app or lock the screen to verify resilience.*
                    </Text>
                </Card.Content>
            </Card>

            <Card style={styles.card}>
                <Card.Content>
                    <View style={[styles.row, { justifyContent: 'space-between' }]}>
                        <Text style={styles.sectionHeader}>Native State</Text>
                        <Button mode="text" onPress={checkRinging}>REFRESH</Button>
                    </View>
                    <Text style={styles.statusText}>{ringingStatus}</Text>
                </Card.Content>
            </Card>

            <View style={styles.logContainer}>
                <Text style={styles.sectionHeader}>JavaScript Telemetry Logs</Text>
                <Divider style={{ marginVertical: 8 }} />
                {logs.map((L, i) => (
                    <Text key={i} style={styles.logText}>{L}</Text>
                ))}
            </View>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    content: { padding: 16 },
    title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 20 },
    card: { marginBottom: 16, backgroundColor: '#1E1E1E' },
    sectionHeader: { fontSize: 16, color: '#00E5FF', fontWeight: 'bold', marginBottom: 8 },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    label: { color: '#FFF' },
    buttonRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
    statusText: { fontSize: 18, color: '#4CAF50', fontFamily: 'monospace' },
    logContainer: { marginTop: 20, padding: 16, backgroundColor: '#000', borderRadius: 8 },
    logText: { color: '#0F0', fontFamily: 'monospace', fontSize: 11, marginBottom: 4 }
});
