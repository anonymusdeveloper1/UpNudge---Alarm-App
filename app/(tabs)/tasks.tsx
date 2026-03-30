import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Card } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AVAILABLE_TASKS } from '../../src/domain/types';
import { useAppTheme, spacing } from '../../src/ui/theme';

export default function TasksScreen() {
    const router = useRouter();
    const { colors } = useAppTheme();

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={[styles.title, { color: colors.onBackground }]}>Tasks</Text>
                <View style={[styles.infoCard, { backgroundColor: colors.surfaceVariant }]}>
                    <MaterialCommunityIcons name="information-outline" size={24} color={colors.secondary} />
                    <View style={styles.infoContent}>
                        <Text style={[styles.infoTitle, { color: colors.onSurface }]}>How Tasks Work</Text>
                        <Text style={[styles.infoBody, { color: colors.onSurfaceVariant }]}>
                            When an alarm rings, you must complete a task to dismiss it. This prevents you from turning off your alarm while half-asleep!
                        </Text>
                    </View>
                </View>
                <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>Available Tasks</Text>
                {AVAILABLE_TASKS.map((task) => (
                    <Card key={task.id} style={[styles.taskCard, { backgroundColor: colors.surface }]}>
                        <Card.Content style={styles.taskContent}>
                            <View style={[styles.taskIcon, { backgroundColor: colors.primaryContainer }]}>
                                <MaterialCommunityIcons name={task.icon as any} size={36} color={colors.primary} />
                            </View>
                            <View style={styles.taskInfo}>
                                <Text style={[styles.taskName, { color: colors.onSurface }]}>{task.name}</Text>
                                <Text style={[styles.taskDesc, { color: colors.onSurfaceVariant }]}>{task.description}</Text>
                            </View>
                        </Card.Content>
                        <Card.Actions style={styles.taskActions}>
                            <Button mode="outlined" onPress={() => router.push('/puzzle-preview')} textColor={colors.secondary} style={[styles.previewButton, { borderColor: colors.secondary }]}>Preview Task</Button>
                        </Card.Actions>
                    </Card>
                ))}
                <View style={[styles.comingSoonCard, { backgroundColor: colors.surfaceVariant }]}>
                    <MaterialCommunityIcons name="lock-outline" size={28} color={colors.onSurfaceVariant} />
                    <Text style={[styles.comingSoonText, { color: colors.onSurfaceVariant }]}>More tasks coming soon in UpNudge Premium!</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scroll: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
    title: { fontSize: 32, fontWeight: '800', paddingTop: spacing.md, marginBottom: spacing.lg },
    infoCard: { borderRadius: 16, padding: spacing.lg, flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
    infoContent: { flex: 1 },
    infoTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
    infoBody: { fontSize: 14, lineHeight: 20 },
    sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: spacing.md },
    taskCard: { borderRadius: 16, marginBottom: spacing.md },
    taskContent: { flexDirection: 'row', gap: spacing.md, paddingBottom: spacing.sm },
    taskIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    taskInfo: { flex: 1 },
    taskName: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
    taskDesc: { fontSize: 13, lineHeight: 18 },
    taskActions: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
    previewButton: { borderRadius: 12 },
    comingSoonCard: { borderRadius: 16, padding: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm },
    comingSoonText: { flex: 1, fontSize: 14, lineHeight: 20 },
});
