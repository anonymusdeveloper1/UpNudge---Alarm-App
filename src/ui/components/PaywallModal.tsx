import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Modal, Portal, Text, Button } from 'react-native-paper';
import { useAppTheme, spacing } from '../theme';

interface PaywallModalProps {
    visible: boolean;
    onDismiss: () => void;
}

export default function PaywallModal({ visible, onDismiss }: PaywallModalProps) {
    const { colors } = useAppTheme();

    return (
        <Portal>
            <Modal visible={visible} onDismiss={onDismiss} contentContainerStyle={[styles.modal, { backgroundColor: colors.surface }]}>
                <Text style={styles.emoji}>🔒</Text>
                <Text style={[styles.title, { color: colors.onSurface }]}>Alarm Limit Reached</Text>
                <Text style={[styles.body, { color: colors.onSurfaceVariant }]}>
                    UpNudge Free supports up to 5 alarms.{'\n'}
                    Premium coming soon!
                </Text>
                <Button mode="contained" onPress={onDismiss} style={styles.button} buttonColor={colors.primary}>Got it</Button>
            </Modal>
        </Portal>
    );
}

const styles = StyleSheet.create({
    modal: { margin: spacing.lg, borderRadius: 24, padding: spacing.xl, alignItems: 'center' },
    emoji: { fontSize: 48, marginBottom: spacing.md },
    title: { fontSize: 22, fontWeight: '700', marginBottom: spacing.sm, textAlign: 'center' },
    body: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: spacing.lg },
    button: { borderRadius: 12, width: '100%' },
});
