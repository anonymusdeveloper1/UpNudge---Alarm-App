import React from 'react';
import { View, StyleSheet, ScrollView, Platform, TouchableOpacity } from 'react-native';
import { Text, Switch, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSettingsStore } from '../../src/stores/settingsStore';
import { useAppTheme, spacing } from '../../src/ui/theme';

export default function SettingsScreen() {
    const router = useRouter();
    const { isDark, colors } = useAppTheme();
    const toggleTheme = useSettingsStore((s) => s.toggleTheme);
    const use24Hour = useSettingsStore((s) => s.use24Hour);
    const toggleTimeFormat = useSettingsStore((s) => s.toggleTimeFormat);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={[styles.title, { color: colors.onBackground }]}>Settings</Text>

                {/* Appearance */}
                <Text style={[styles.sectionTitle, { color: colors.onSurfaceVariant }]}>APPEARANCE</Text>
                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
                    <View style={styles.row}>
                        <View style={styles.rowLeft}>
                            <MaterialCommunityIcons
                                name={isDark ? 'weather-night' : 'white-balance-sunny'}
                                size={24}
                                color={colors.primary}
                            />
                            <View style={styles.rowText}>
                                <Text style={[styles.rowTitle, { color: colors.onSurface }]}>Dark Mode</Text>
                                <Text style={[styles.rowSubtitle, { color: colors.onSurfaceVariant }]}>
                                    {isDark ? 'Dark theme enabled' : 'Light theme enabled'}
                                </Text>
                            </View>
                        </View>
                        <Switch
                            value={isDark}
                            onValueChange={toggleTheme}
                            color={colors.primary}
                        />
                    </View>
                </View>

                {/* Alarms */}
                <Text style={[styles.sectionTitle, { color: colors.onSurfaceVariant }]}>ALARMS</Text>
                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
                    <View style={styles.row}>
                        <View style={styles.rowLeft}>
                            <MaterialCommunityIcons name="clock-outline" size={24} color={colors.primary} />
                            <View style={styles.rowText}>
                                <Text style={[styles.rowTitle, { color: colors.onSurface }]}>24-Hour Clock</Text>
                                <Text style={[styles.rowSubtitle, { color: colors.onSurfaceVariant }]}>
                                    {use24Hour ? '14:30 format' : '2:30 PM format'}
                                </Text>
                            </View>
                        </View>
                        <Switch value={use24Hour} onValueChange={toggleTimeFormat} color={colors.primary} />
                    </View>
                </View>

                {/* Permissions — Android only */}
                {Platform.OS === 'android' && (
                    <>
                        <Text style={[styles.sectionTitle, { color: colors.onSurfaceVariant }]}>PERMISSIONS & RELIABILITY</Text>
                        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
                            <TouchableOpacity onPress={() => router.push('/permissions')} style={styles.row} activeOpacity={0.7}>
                                <View style={styles.rowLeft}>
                                    <MaterialCommunityIcons name="shield-check-outline" size={24} color={colors.primary} />
                                    <View style={styles.rowText}>
                                        <Text style={[styles.rowTitle, { color: colors.onSurface }]}>System Diagnostics</Text>
                                        <Text style={[styles.rowSubtitle, { color: colors.onSurfaceVariant }]}>
                                            View OS permissions and background overrides
                                        </Text>
                                    </View>
                                </View>
                                <MaterialCommunityIcons name="chevron-right" size={24} color={colors.onSurfaceVariant} />
                            </TouchableOpacity>
                        </View>
                    </>
                )}

                {/* About */}
                <Text style={[styles.sectionTitle, { color: colors.onSurfaceVariant }]}>ABOUT</Text>
                <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
                    <View style={styles.row}>
                        <View style={styles.rowLeft}>
                            <MaterialCommunityIcons name="information-outline" size={24} color={colors.primary} />
                            <View style={styles.rowText}>
                                <Text style={[styles.rowTitle, { color: colors.onSurface }]}>UpNudge</Text>
                                <Text style={[styles.rowSubtitle, { color: colors.onSurfaceVariant }]}>
                                    Version 1.0.0 — MVP
                                </Text>
                            </View>
                        </View>
                    </View>
                    <Divider style={{ backgroundColor: colors.outline }} />
                    <View style={styles.row}>
                        <View style={styles.rowLeft}>
                            <MaterialCommunityIcons name="puzzle-outline" size={24} color={colors.primary} />
                            <View style={styles.rowText}>
                                <Text style={[styles.rowTitle, { color: colors.onSurface }]}>Free Plan</Text>
                                <Text style={[styles.rowSubtitle, { color: colors.onSurfaceVariant }]}>
                                    Up to 5 alarms • Premium coming soon
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                <Text style={[styles.tagline, { color: colors.onSurfaceVariant }]}>
                    A nudge you can't ignore — solve a task to dismiss.
                </Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scroll: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xxl,
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        paddingTop: spacing.md,
        marginBottom: spacing.lg,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 1,
        marginBottom: spacing.sm,
        marginTop: spacing.md,
        marginLeft: spacing.xs,
    },
    card: {
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: spacing.md,
    },
    rowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: spacing.md,
    },
    rowText: {
        flex: 1,
    },
    rowTitle: {
        fontSize: 16,
        fontWeight: '600',
    },
    rowSubtitle: {
        fontSize: 13,
        marginTop: 2,
    },
    tagline: {
        fontSize: 13,
        textAlign: 'center',
        marginTop: spacing.xl,
        fontStyle: 'italic',
    },
});
