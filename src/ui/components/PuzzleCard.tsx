import React, { useState, useCallback } from 'react';
import { View, StyleSheet, TextInput } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { generatePuzzle, checkAnswer } from '../../domain/puzzleLogic';
import type { PuzzleTask } from '../../domain/types';
import { useAppTheme, spacing } from '../theme';

interface PuzzleCardProps {
    onSuccess: () => void;
    previewMode?: boolean;
}

export default function PuzzleCard({ onSuccess, previewMode }: PuzzleCardProps) {
    const { colors } = useAppTheme();
    const [puzzle, setPuzzle] = useState<PuzzleTask>(generatePuzzle());
    const [answer, setAnswer] = useState('');
    const [error, setError] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = useCallback(() => {
        const num = parseInt(answer, 10);
        if (isNaN(num)) { setError(true); return; }
        if (checkAnswer(puzzle, num)) {
            setSuccess(true);
            setError(false);
            if (!previewMode) {
                setTimeout(() => onSuccess(), 600);
            } else {
                setTimeout(() => { setPuzzle(generatePuzzle()); setAnswer(''); setSuccess(false); }, 1200);
            }
        } else {
            setError(true);
            setAnswer('');
        }
    }, [answer, puzzle, previewMode, onSuccess]);

    return (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: success ? '#69F0AE' : error ? colors.error : colors.outline }]}>
            <Text style={[styles.instruction, { color: colors.onSurfaceVariant }]}>Solve to {previewMode ? 'practice' : 'dismiss'}</Text>
            <Text style={[styles.puzzleText, { color: colors.secondary }]}>{puzzle.display}</Text>
            <TextInput
                style={[styles.input, { backgroundColor: colors.surfaceVariant, color: colors.onSurface, borderColor: error ? colors.error : 'transparent' }]}
                value={answer}
                onChangeText={(t) => { setAnswer(t); setError(false); }}
                keyboardType="number-pad"
                placeholder="Your answer"
                placeholderTextColor={colors.onSurfaceVariant}
                editable={!success}
                onSubmitEditing={handleSubmit}
                autoFocus
            />
            {error && <Text style={[styles.errorText, { color: colors.error }]}>Wrong answer — try again!</Text>}
            {success && <Text style={styles.successText}>✓ Correct!</Text>}
            <Button mode="contained" onPress={handleSubmit} disabled={success || answer.length === 0}
                style={styles.submitButton} buttonColor={colors.primary}>
                Submit
            </Button>
        </View>
    );
}

const styles = StyleSheet.create({
    card: { marginHorizontal: spacing.lg, borderRadius: 20, padding: spacing.lg, borderWidth: 2, alignItems: 'center' },
    instruction: { fontSize: 14, fontWeight: '600', marginBottom: spacing.md, letterSpacing: 1 },
    puzzleText: { fontSize: 36, fontWeight: '800', marginBottom: spacing.lg, fontVariant: ['tabular-nums'] },
    input: { width: '100%', fontSize: 28, fontWeight: '700', textAlign: 'center', borderRadius: 12, paddingVertical: 12, borderWidth: 2, fontVariant: ['tabular-nums'] },
    errorText: { fontSize: 13, fontWeight: '600', marginTop: spacing.sm },
    successText: { fontSize: 18, fontWeight: '700', color: '#69F0AE', marginTop: spacing.sm },
    submitButton: { marginTop: spacing.md, borderRadius: 12, width: '100%' },
});
