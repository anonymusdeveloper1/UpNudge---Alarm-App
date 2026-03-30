import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Modal, Portal, Card, Text, Button, useTheme } from 'react-native-paper';
import { MissingPermissionType, resolvePermission } from '../alarm/permissionGuard';

interface Props {
    visible: boolean;
    missingType: MissingPermissionType | null;
    onDismiss: () => void;
    onResolved?: () => void;
}

export default function PermissionRequiredModal({ visible, missingType, onDismiss, onResolved }: Props) {
    const theme = useTheme();

    if (!missingType) return null;

    const config = {
        NOTIFICATIONS: {
            title: "Notifications Disabled",
            text: "UpNudge requires Notification permissions to display the alarm dropdown and puzzle when an alarm fires. Please grant this permission to proceed.",
            button: "GRANT PERMISSION"
        },
        EXACT_ALARMS: {
            title: "Exact Alarms Blocked",
            text: "Android prevents apps from scheduling exact alarms to save battery by default. You must explicitly allow this in Settings to schedule a reliable alarm.",
            button: "OPEN SETTINGS"
        }
    };

    const details = config[missingType];

    const handleAction = async () => {
        const handledSync = await resolvePermission(missingType);
        if (handledSync && onResolved) {
            onResolved();
        } else {
            // Dismiss the modal since Settings opened
            onDismiss();
        }
    };

    return (
        <Portal>
            <Modal visible={visible} onDismiss={onDismiss} contentContainerStyle={styles.containerStyle}>
                <Card style={{ backgroundColor: '#1E1E1E' }}>
                    <Card.Content>
                        <Text variant="titleLarge" style={{ color: theme.colors.error, fontWeight: 'bold', marginBottom: 12 }}>
                            {details.title}
                        </Text>
                        <Text variant="bodyMedium" style={{ color: '#E0E0E0', marginBottom: 20 }}>
                            {details.text}
                        </Text>
                        <View style={styles.actions}>
                            <Button mode="text" onPress={onDismiss} textColor="#AAA">CANCEL</Button>
                            <Button mode="contained" buttonColor={theme.colors.error} onPress={handleAction}>
                                {details.button}
                            </Button>
                        </View>
                    </Card.Content>
                </Card>
            </Modal>
        </Portal>
    );
}

const styles = StyleSheet.create({
    containerStyle: { padding: 20 },
    actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }
});
