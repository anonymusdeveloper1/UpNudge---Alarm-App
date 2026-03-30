import React, { useEffect, useRef } from 'react';
import { View, TouchableOpacity, StyleSheet, Platform, Animated } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../theme';

interface TabItem {
    key: string;
    label: string;
    icon: string;
    iconFocused: string;
}

interface CustomTabBarProps {
    state: any;
    descriptors: any;
    navigation: any;
}

const TABS: TabItem[] = [
    { key: 'index', label: 'Alarms', icon: 'clock-outline', iconFocused: 'clock' },
    { key: 'timer', label: 'Timer', icon: 'timer-sand-empty', iconFocused: 'timer-sand-full' },
    { key: 'tasks', label: 'Tasks', icon: 'account-outline', iconFocused: 'account' },
    { key: 'settings', label: 'Settings', icon: 'cog-outline', iconFocused: 'cog' },
];

function TabItemAnimated({
    tab,
    isFocused,
    onPress,
    colors,
}: {
    tab: TabItem;
    isFocused: boolean;
    onPress: () => void;
    colors: any;
}) {
    const scaleAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.sequence([
            Animated.spring(scaleAnim, {
                toValue: isFocused ? 1.15 : 0.9,
                useNativeDriver: true,
                friction: 5,
                tension: 120,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                useNativeDriver: true,
                friction: 5,
                tension: 80,
            }),
        ]).start();
    }, [isFocused]);

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.6} style={styles.tabTouchable}>
            <Animated.View
                style={[
                    styles.tabItem,
                    isFocused && [styles.tabItemActive, { backgroundColor: colors.primary }],
                    { transform: [{ scale: scaleAnim }] },
                ]}
            >
                <MaterialCommunityIcons
                    name={(isFocused ? tab.iconFocused : tab.icon) as any}
                    size={22}
                    color={isFocused ? '#FFFFFF' : colors.onSurfaceVariant}
                />
            </Animated.View>
        </TouchableOpacity>
    );
}

export default function CustomTabBar({ state, descriptors, navigation }: CustomTabBarProps) {
    const { colors } = useAppTheme();
    const insets = useSafeAreaInsets();
    const bottomPadding = Math.max(insets.bottom, 60);

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: colors.surface,
                    paddingBottom: bottomPadding,
                    ...Platform.select({
                        ios: {
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: -3 },
                            shadowOpacity: 0.06,
                            shadowRadius: 8,
                        },
                        android: { elevation: 8 },
                        default: {},
                    }),
                },
            ]}
        >
            {state.routes.map((route: any, index: number) => {
                const isFocused = state.index === index;
                const tab = TABS.find((t) => t.key === route.name);
                if (!tab) return null;

                const onPress = () => {
                    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                    if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
                };

                return (
                    <TabItemAnimated key={route.key} tab={tab} isFocused={isFocused} onPress={onPress} colors={colors} />
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingTop: 16,
    },
    tabTouchable: {
        flex: 1,
        alignItems: 'center',
    },
    tabItem: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabItemActive: {
        width: 44,
        height: 44,
        borderRadius: 22,
    },
});
