import React from 'react';
import { Tabs } from 'expo-router';
import CustomTabBar from '../../src/ui/components/CustomTabBar';

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{ headerShown: false }}
            tabBar={(props) => <CustomTabBar {...props} />}
        >
            <Tabs.Screen name="index" options={{ title: 'Alarms' }} />
            <Tabs.Screen name="timer" options={{ title: 'Timer' }} />
            <Tabs.Screen name="tasks" options={{ title: 'Tasks' }} />
            <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
        </Tabs>
    );
}
