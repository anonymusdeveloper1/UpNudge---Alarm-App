import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { DAY_LABELS } from '../../domain/types';
import { useAppTheme, spacing } from '../theme';

interface DayChipsProps {
    selected: number[];
    onToggle: (day: number) => void;
}

export default function DayChips({ selected, onToggle }: DayChipsProps) {
    const { colors } = useAppTheme();

    return (
        <View style={styles.container}>
            {DAY_LABELS.map((label, index) => {
                const isSelected = selected.includes(index);
                return (
                    <TouchableOpacity
                        key={index}
                        style={styles.chip}
                        onPress={() => onToggle(index)}
                        activeOpacity={0.6}
                    >
                        <Text style={[styles.chipText, { color: isSelected ? colors.primary : colors.onSurfaceVariant }]}>
                            {label}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.md,
    },
    chip: {
        paddingVertical: 8,
        paddingHorizontal: 4,
        flex: 1,
        alignItems: 'center',
    },
    chipText: { fontSize: 14, fontWeight: '600' },
});
