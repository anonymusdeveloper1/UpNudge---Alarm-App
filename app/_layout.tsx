import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { useAppTheme } from '../src/ui/theme';
import { useAlarmStore } from '../src/stores/alarmStore';
import { useSettingsStore } from '../src/stores/settingsStore';
import { useTimerEvents } from '../src/timer/useTimerEvents';

// ─── Alarm notification system REMOVED ─────────────────────────────────────
// All notifee foreground service, background event handling, and alarm-specific
// notification logic has been stripped. Will be rebuilt with the new architecture.

export default function RootLayout() {
    const loadFromStorage = useAlarmStore((s) => s.loadFromStorage);
    const loadSettings = useSettingsStore((s) => s.loadSettings);
    const { isDark, paperTheme, colors } = useAppTheme();

    // Wire up native timer events → Zustand store
    useTimerEvents();

    useEffect(() => {
        loadFromStorage();
        loadSettings();
    }, []);

    return (
        <PaperProvider theme={paperTheme}>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <Stack
                screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: colors.background },
                    animation: 'fade',
                }}
            >
                <Stack.Screen name="(tabs)" />
                <Stack.Screen
                    name="ringing"
                    options={{
                        gestureEnabled: false,
                        presentation: 'fullScreenModal',
                    }}
                />
                <Stack.Screen
                    name="alarm-form"
                    options={{
                        presentation: 'transparentModal',
                        animation: 'none',
                        contentStyle: { backgroundColor: 'transparent' },
                    }}
                />
                <Stack.Screen
                    name="puzzle-preview"
                    options={{
                        presentation: 'modal',
                        animation: 'slide_from_bottom',
                    }}
                />
            </Stack>
        </PaperProvider>
    );
}
