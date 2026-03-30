import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
    View, StyleSheet, ScrollView, TextInput, Alert, Animated,
    PanResponder, Dimensions, TouchableOpacity, TouchableWithoutFeedback,
    KeyboardAvoidingView, Platform, BackHandler,
} from 'react-native';
import { Text, Button, Switch, IconButton } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { useAlarmStore } from '../src/stores/alarmStore';
import { useSettingsStore } from '../src/stores/settingsStore';
import DayChips from '../src/ui/components/DayChips';
import DrumTimePicker from '../src/ui/components/DrumTimePicker';
import { useAppTheme, spacing } from '../src/ui/theme';
import PermissionRequiredModal from '../src/components/PermissionRequiredModal';
import { assertCanScheduleAlarms, MissingPermissionType } from '../src/alarm/permissionGuard';

const { height: SCREEN_H } = Dimensions.get('window');
const SHEET_TOP_GAP = 56;
const DISMISS_THRESHOLD = 140;

export default function AlarmFormScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ id?: string }>();
    const { alarms, addAlarm, editAlarm } = useAlarmStore();
    const { colors } = useAppTheme();
    const insets = useSafeAreaInsets();
    const use24Hour = useSettingsStore((s) => s.use24Hour);

    const existingAlarm = params.id ? alarms.find((a) => a.id === params.id) : null;
    const isEditing = !!existingAlarm;

    const [hour, setHour] = useState(existingAlarm?.hour ?? 7);
    const [minute, setMinute] = useState(existingAlarm?.minute ?? 30);
    const [label, setLabel] = useState(existingAlarm?.label ?? '');
    const [enabled, setEnabled] = useState(existingAlarm?.enabled ?? true);
    const [repeatDays, setRepeatDays] = useState<number[]>(existingAlarm?.repeatDays ?? []);
    const [soundUri, setSoundUri] = useState<string | undefined>(existingAlarm?.soundUri);
    const [soundName, setSoundName] = useState<string | undefined>(existingAlarm?.soundName);

    // Permission Interceptor state
    const [missingPermission, setMissingPermission] = useState<MissingPermissionType | null>(null);

    // Sheet vertical offset — starts off-screen, slides in
    const dragY = useRef(new Animated.Value(SCREEN_H)).current;

    /* ── Slide in on mount ── */
    useEffect(() => {
        Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
            damping: 22,
            stiffness: 220,
        }).start();
    }, []);

    /* ── Intercept Android hardware back button ── */
    useEffect(() => {
        const handler = BackHandler.addEventListener('hardwareBackPress', () => {
            dismiss();
            return true; // prevent default back
        });
        return () => handler.remove();
    }, []);

    /* ── Shared slide-out dismiss ── */
    const dismiss = (callback?: () => void) => {
        Animated.timing(dragY, {
            toValue: SCREEN_H,
            duration: 280,
            useNativeDriver: true,
        }).start(() => {
            if (callback) callback();
            router.back();
        });
    };

    /* ── Drag handle PanResponder ── */
    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gs) => gs.dy > 8,
            onPanResponderMove: (_, gs) => {
                if (gs.dy > 0) {
                    dragY.setValue(gs.dy);
                }
            },
            onPanResponderRelease: (_, gs) => {
                if (gs.dy > DISMISS_THRESHOLD || gs.vy > 0.5) {
                    dismiss();
                } else {
                    // Snap back
                    Animated.spring(dragY, {
                        toValue: 0,
                        useNativeDriver: true,
                        damping: 20,
                        stiffness: 300,
                    }).start();
                }
            },
        })
    ).current;

    const timeRemaining = useMemo(() => {
        const now = new Date();
        const alarmDate = new Date();
        alarmDate.setHours(hour, minute, 0, 0);
        if (alarmDate <= now) alarmDate.setDate(alarmDate.getDate() + 1);
        const diffMs = alarmDate.getTime() - now.getTime();
        const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        if (diffHrs === 0) return `Alarm in ${diffMins} minutes`;
        return `Alarm in ${diffHrs} hr ${diffMins} min`;
    }, [hour, minute]);

    const handlePickSound = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({ type: 'audio/*', copyToCacheDirectory: true });
            if (!result.canceled && result.assets && result.assets.length > 0) {
                const asset = result.assets[0];
                setSoundUri(asset.uri);
                setSoundName(asset.name);
            }
        } catch {
            Alert.alert('Error', 'Could not pick sound file.');
        }
    };

    const handleRemoveSound = () => {
        setSoundUri(undefined);
        setSoundName(undefined);
    };

    const handleSave = async () => {
        // PERMISSION GATE: Block save if critical native capabilities are missing
        const missing = await assertCanScheduleAlarms();
        if (missing) {
            setMissingPermission(missing);
            return;
        }

        if (isEditing && params.id) {
            await editAlarm(params.id, { hour, minute, label, enabled, repeatDays, soundUri, soundName });
        } else {
            await addAlarm({ hour, minute, label, enabled, repeatDays, snoozeAllowed: false, soundUri, soundName });
        }
        dismiss();
    };

    // Backdrop opacity tied to drag
    const backdropOpacity = dragY.interpolate({
        inputRange: [0, SCREEN_H * 0.5],
        outputRange: [0.45, 0],
        extrapolate: 'clamp',
    });

    return (
        <View style={styles.root}>
            {/* Backdrop */}
            <TouchableWithoutFeedback onPress={() => dismiss()}>
                <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} />
            </TouchableWithoutFeedback>

            {/* Sheet */}
            <Animated.View
                style={[
                    styles.sheet,
                    {
                        backgroundColor: colors.background,
                        marginTop: SHEET_TOP_GAP + insets.top,
                        paddingBottom: insets.bottom,
                        transform: [{ translateY: dragY }],
                    },
                ]}
            >
                {/* Drag Handle */}
                <View {...panResponder.panHandlers} style={styles.handleArea}>
                    <View style={[styles.handle, { backgroundColor: colors.onSurfaceVariant }]} />
                </View>

                {/* Header — outside ScrollView so taps aren't stolen */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => dismiss()} hitSlop={12}>
                        <Text style={[styles.cancelText, { color: colors.onSurfaceVariant }]}>Cancel</Text>
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.onBackground }]}>
                        {isEditing ? 'Edit Alarm' : 'Add Alarm'}
                    </Text>
                    <TouchableOpacity onPress={handleSave} hitSlop={12}>
                        <Text style={[styles.saveText, { color: colors.primary }]}>Save</Text>
                    </TouchableOpacity>
                </View>

                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={{ flex: 1 }}
                >
                    <ScrollView
                        contentContainerStyle={styles.scroll}
                        showsVerticalScrollIndicator={false}
                        bounces
                    >

                        {/* Drum Time Picker */}
                        <View style={[styles.pickerCard, { backgroundColor: colors.surface }]}>
                            <View style={styles.alarmSetIndicator}>
                                <View style={[styles.alarmSetDot, { backgroundColor: colors.primary }]} />
                                <Text style={[styles.alarmSetLabel, { color: colors.onSurfaceVariant }]}>
                                    Alarm Set
                                </Text>
                            </View>
                            <DrumTimePicker
                                hour={hour}
                                minute={minute}
                                use24Hour={use24Hour}
                                onHourChange={setHour}
                                onMinuteChange={setMinute}
                            />
                        </View>

                        {/* Time Remaining */}
                        <Text style={[styles.remainingText, { color: colors.onSurfaceVariant }]}>
                            {timeRemaining}
                        </Text>

                        {/* Settings */}
                        <Text style={[styles.sectionTitle, { color: colors.onBackground }]}>Settings</Text>

                        <DayChips
                            selected={repeatDays}
                            onToggle={(day) => {
                                setRepeatDays((prev) =>
                                    prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
                                );
                            }}
                        />

                        {/* Alarm Name */}
                        <View style={[styles.fieldRow, { borderBottomColor: colors.outline }]}>
                            <Text style={[styles.fieldLabel, { color: colors.onSurfaceVariant }]}>Alarm Name</Text>
                            <TextInput
                                style={[styles.fieldValue, { color: colors.onSurface }]}
                                value={label}
                                onChangeText={setLabel}
                                placeholder="Wake up"
                                placeholderTextColor={colors.onSurfaceVariant}
                                maxLength={50}
                            />
                        </View>

                        {/* Alarm Sound */}
                        <View style={[styles.fieldRow, { borderBottomColor: colors.outline }]}>
                            <Text style={[styles.fieldLabel, { color: colors.onSurfaceVariant }]}>Alarm sound</Text>
                            <View style={styles.fieldRight}>
                                <Text
                                    style={[styles.fieldValueLink, { color: colors.primary }]}
                                    onPress={handlePickSound}
                                >
                                    {soundName || 'Default'}
                                </Text>
                                {soundUri ? (
                                    <IconButton
                                        icon="close-circle-outline"
                                        iconColor={colors.onSurfaceVariant}
                                        size={18}
                                        onPress={handleRemoveSound}
                                        style={{ margin: 0 }}
                                    />
                                ) : (
                                    <Text style={[styles.chevron, { color: colors.primary }]}>›</Text>
                                )}
                            </View>
                        </View>

                        {/* Repeat Toggle */}
                        <View style={[styles.fieldRow, { borderBottomColor: colors.outline }]}>
                            <Text style={[styles.fieldLabel, { color: colors.onSurfaceVariant }]}>Repeat</Text>
                            <Switch
                                value={repeatDays.length > 0}
                                onValueChange={(val) => {
                                    if (val) setRepeatDays([0, 1, 2, 3, 4, 5, 6]);
                                    else setRepeatDays([]);
                                }}
                                color={colors.primary}
                            />
                        </View>

                        {/* Save Button */}
                        <Button
                            mode="contained"
                            onPress={handleSave}
                            style={styles.saveButton}
                            buttonColor={colors.primary}
                            labelStyle={styles.saveLabel}
                        >
                            Save
                        </Button>
                    </ScrollView>
                </KeyboardAvoidingView>
            </Animated.View>

            <PermissionRequiredModal
                visible={missingPermission !== null}
                missingType={missingPermission}
                onDismiss={() => setMissingPermission(null)}
                onResolved={() => {
                    setMissingPermission(null);
                    handleSave(); // Resume save flow automatically!
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#000',
    },
    sheet: {
        flex: 1,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 16,
    },
    handleArea: {
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 8,
    },
    handle: {
        width: 40,
        height: 5,
        borderRadius: 3,
        opacity: 0.35,
    },
    scroll: {
        paddingHorizontal: spacing.lg,
        paddingBottom: 120,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.lg,
    },
    cancelText: {
        fontSize: 16,
        fontWeight: '500',
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '600',
    },
    saveText: {
        fontSize: 16,
        fontWeight: '600',
    },
    pickerCard: {
        borderRadius: 20,
        overflow: 'hidden',
        marginTop: spacing.sm,
        padding: spacing.md,
    },
    alarmSetIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        marginBottom: -spacing.sm,
    },
    alarmSetDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    alarmSetLabel: {
        fontSize: 14,
        fontWeight: '500',
    },
    remainingText: {
        fontSize: 14,
        textAlign: 'center',
        marginTop: spacing.sm,
        marginBottom: spacing.lg,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '600',
        marginBottom: spacing.md,
    },
    fieldRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
    },
    fieldLabel: { fontSize: 16 },
    fieldValue: { fontSize: 16, textAlign: 'right', flex: 1, marginLeft: spacing.lg },
    fieldValueLink: { fontSize: 16, fontWeight: '500' },
    fieldRight: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    chevron: { fontSize: 24, fontWeight: '300', marginLeft: 2 },
    saveButton: {
        marginTop: spacing.xl,
        borderRadius: 14,
        paddingVertical: 8,
    },
    saveLabel: { fontSize: 18, fontWeight: '600' },
});
