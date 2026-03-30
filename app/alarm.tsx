import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from 'react-native-paper';
import { markSolved, snoozeAlarm } from '../src/alarm/alarmNative';
import { pickPuzzleForAlarm } from '../src/puzzles/pickPuzzleForAlarm';
import { PuzzleHost } from '../src/puzzles/PuzzleHost';

export default function AlarmRingingScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();

    // Dynamically pick the right puzzle for this specific alarm
    const puzzle = useMemo(() => pickPuzzleForAlarm(id || ''), [id]);

    const handlePuzzleSolved = async () => {
        if (!id) return;
        try {
            await markSolved(id);
            // Dismiss the AlarmActivity by navigating back to the main app flow
            router.replace('/');
        } catch (error) {
            console.error('Failed to mark alarm as solved:', error);
        }
    };

    const handleSnooze = async () => {
        if (!id) return;
        try {
            await snoozeAlarm(id, 5); // Snooze for 5 seconds
            // Dismiss the AlarmActivity
            router.replace('/');
        } catch (error) {
            console.error('Failed to snooze alarm:', error);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Alarm Ringing!</Text>

            {/* The PuzzleHost mounts the specific puzzle module and manages its session */}
            <PuzzleHost
                module={puzzle}
                onSolved={handlePuzzleSolved}
            />

            <View style={styles.buttonContainer}>
                <Button mode="outlined" onPress={handleSnooze} style={styles.snoozeButton}>
                    Snooze (5s)
                </Button>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212', // Dark background for alarm
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        paddingTop: 80, // Leave some room at top
    },
    title: {
        fontSize: 32,
        color: '#FFF',
        fontWeight: 'bold',
        marginBottom: 32,
    },
    buttonContainer: {
        width: '100%',
        paddingBottom: 40,
    },
    snoozeButton: {
        paddingVertical: 8,
        borderColor: '#AAA',
    }
});
