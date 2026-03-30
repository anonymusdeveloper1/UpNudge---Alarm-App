import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import PuzzleCard from '../src/ui/components/PuzzleCard';
import { useAppTheme, spacing } from '../src/ui/theme';

export default function PuzzlePreviewScreen() {
    const router = useRouter();
    const { colors } = useAppTheme();

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <View style={styles.header}>
                <Button onPress={() => router.back()} textColor={colors.onSurfaceVariant}>Close</Button>
                <Text style={[styles.headerTitle, { color: colors.onSurface }]}>Puzzle Preview</Text>
                <View style={{ width: 64 }} />
            </View>
            <View style={styles.content}>
                <Text style={[styles.info, { color: colors.onSurfaceVariant }]}>
                    This is what you'll see when your alarm rings.{'\n'}
                    Solve the puzzle to practice!
                </Text>
                <PuzzleCard onSuccess={() => { }} previewMode />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
    headerTitle: { fontSize: 18, fontWeight: '700' },
    content: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.lg },
    info: { fontSize: 15, textAlign: 'center', marginBottom: spacing.xl, lineHeight: 22 },
});
