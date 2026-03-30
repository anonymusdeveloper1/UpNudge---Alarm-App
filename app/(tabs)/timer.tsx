import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    View, StyleSheet, ScrollView, TouchableOpacity, TextInput,
    Modal, Dimensions, KeyboardAvoidingView, Platform, Alert
} from 'react-native';
import { Text, Button } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTimerStore, TimerStatus } from '../../src/stores/timerStore';
import { formatCountdown } from '../../src/domain/timeUtils';
import { useAppTheme, spacing } from '../../src/ui/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';

const GRID_COLS = 3;
const GRID_GAP = spacing.sm;
const GRID_PADDING = 8;
const SCREEN_PAD = spacing.lg;
const tileWidth = (Dimensions.get('window').width - (SCREEN_PAD * 2) - (GRID_PADDING * 2) - (GRID_GAP * (GRID_COLS - 1))) / GRID_COLS;

/* ─── Helper: format preset duration for display ─────────────────────── */
function presetDisplay(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    const parts: string[] = [];
    if (h > 0) parts.push(`${h}h`);
    if (m > 0) parts.push(`${m}m`);
    if (s > 0 || parts.length === 0) parts.push(`${s}s`);
    return parts.join(' ');
}

/* ─── Clamp helper ───────────────────────────────────────────────────── */
function clampInt(val: string, min: number, max: number): string {
    const n = parseInt(val, 10);
    if (isNaN(n)) return '';
    if (n < min) return String(min);
    if (n > max) return String(max);
    return String(n);
}

export default function TimerScreen() {
    const {
        status, remainingSeconds, durationSeconds, presetId,
        presets, presetsLoaded, selectedPresetId,
        start, pause, resume, reset,
        loadPresets, selectPreset, addPreset, deletePreset,
    } = useTimerStore();
    const { colors } = useAppTheme();

    const isActive = status === 'running' || status === 'paused' || status === 'finished';

    // ─── Edit mode ─────────────────────────────────────────────────
    const [editing, setEditing] = useState(false);

    // ─── Add dialog ────────────────────────────────────────────────
    const [showAdd, setShowAdd] = useState(false);
    const [addName, setAddName] = useState('');
    const [addH, setAddH] = useState('');
    const [addM, setAddM] = useState('');
    const [addS, setAddS] = useState('');
    const [addError, setAddError] = useState('');

    // ─── Delete dialog ─────────────────────────────────────────────
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; label: string } | null>(null);

    useEffect(() => {
        if (!presetsLoaded) loadPresets();
    }, []);

    // Sync from native every time this tab gains focus
    const syncFromNative = useTimerStore((s) => s.syncFromNative);
    useFocusEffect(
        useCallback(() => {
            syncFromNative();
        }, [syncFromNative])
    );

    /* ── Preset selection with active-timer guard ──────────────────── */
    const handlePresetTap = (tappedId: string) => {
        if (editing) {
            const preset = presets.find(p => p.id === tappedId);
            if (!preset) return;

            // Block deletion if preset is active
            if (presetId === tappedId && isActive) {
                Alert.alert(
                    'Preset In Use',
                    'This preset is currently active. Stop the timer first.',
                    [{ text: 'OK' }]
                );
                return;
            }
            setDeleteTarget({ id: preset.id, label: preset.label || presetDisplay(preset.durationSeconds) });
            return;
        }

        // If same preset, do nothing
        if (tappedId === selectedPresetId) return;

        // If timer is active, show confirm dialog
        if (isActive) {
            Alert.alert(
                'Switch Preset?',
                'The current timer will be stopped. You\'ll need to press Start to begin the new timer.',
                [
                    { text: 'Cancel', style: 'cancel' },
                    {
                        text: 'Stop & Switch',
                        style: 'destructive',
                        onPress: () => {
                            reset();
                            // Small delay to let native process reset before selecting new preset
                            setTimeout(() => selectPreset(tappedId), 100);
                        }
                    }
                ]
            );
            return;
        }

        selectPreset(tappedId);
    };

    /* ── Add dialog handlers ────────────────────────────────────────── */
    const openAddDialog = () => {
        setAddName(''); setAddH(''); setAddM(''); setAddS(''); setAddError('');
        setShowAdd(true);
    };

    const handleSavePreset = () => {
        const h = parseInt(addH || '0', 10);
        const m = parseInt(addM || '0', 10);
        const s = parseInt(addS || '0', 10);
        if (isNaN(h) || isNaN(m) || isNaN(s)) { setAddError('Enter valid numbers'); return; }
        if (h < 0 || h > 24 || m < 0 || m > 59 || s < 0 || s > 59) { setAddError('Hours 0-24, Min 0-59, Sec 0-59'); return; }
        const total = h * 3600 + m * 60 + s;
        if (total <= 0) { setAddError('Duration must be > 0'); return; }

        if (presets.some(p => p.durationSeconds === total)) {
            setAddError('A preset with this duration already exists.');
            return;
        }

        const label = addName.trim();
        addPreset(label, total);
        setShowAdd(false);
    };

    /* ── Delete dialog handlers ─────────────────────────────────────── */
    const confirmDelete = () => {
        if (deleteTarget) {
            deletePreset(deleteTarget.id);
            setDeleteTarget(null);
            if (presets.length <= 1) setEditing(false);
        }
    };

    /* ── Compute progress for visual ring ────────────────────────────── */
    const progress = durationSeconds > 0 ? remainingSeconds / durationSeconds : 0;

    /* ── Determine button states ────────────────────────────────────── */
    const showStart = status === 'idle' && selectedPresetId && durationSeconds > 0;
    const showPause = status === 'running';
    const showResume = status === 'paused';
    const showStop = status === 'running' || status === 'paused' || status === 'finished';

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                <View style={styles.headerRow}>
                    <Text style={[styles.title, { color: colors.onBackground }]}>Timer</Text>
                </View>

                {/* ── Timer Ring ──────────────────────────────────────────── */}
                <View style={styles.timerContainer}>
                    <View style={[styles.timerRing, {
                        borderColor: status === 'finished' ? colors.error
                            : status === 'running' ? colors.secondary
                                : status === 'paused' ? colors.primary
                                    : colors.outline
                    }]}>
                        <Text style={[styles.timerText, {
                            color: status === 'finished' ? colors.error : colors.onSurface
                        }]}>
                            {status === 'finished' ? 'Done!' : formatCountdown(remainingSeconds)}
                        </Text>
                        {status !== 'idle' && status !== 'finished' && (
                            <Text style={[styles.statusText, { color: colors.onSurfaceVariant }]}>
                                {status === 'running' ? 'Running' : 'Paused'}
                            </Text>
                        )}
                    </View>
                </View>

                {/* ── Controls ────────────────────────────────────────────── */}
                <View style={styles.controls}>
                    {showStop && (
                        <Button
                            mode="contained"
                            onPress={reset}
                            style={styles.controlButton}
                            buttonColor={status === 'finished' ? colors.error : colors.surfaceVariant}
                            textColor={status === 'finished' ? '#fff' : colors.onSurface}
                        >
                            {status === 'finished' ? 'Dismiss' : 'Stop'}
                        </Button>
                    )}
                    {showStart && (
                        <Button mode="contained" onPress={start} style={styles.controlButton} buttonColor={colors.primary}>
                            Start
                        </Button>
                    )}
                    {showPause && (
                        <Button mode="contained" onPress={pause} style={styles.controlButton} buttonColor={colors.error}>
                            Pause
                        </Button>
                    )}
                    {showResume && (
                        <Button mode="contained" onPress={resume} style={styles.controlButton} buttonColor={colors.primary}>
                            Resume
                        </Button>
                    )}
                </View>

                {/* ── Presets Header ─────────────────────────────────────── */}
                <View style={styles.presetsHeader}>
                    <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>Presets</Text>
                    {presets.length > 0 && (
                        <TouchableOpacity onPress={() => setEditing(!editing)} hitSlop={12}>
                            <Text style={[styles.editButton, { color: colors.primary }]}>{editing ? 'Done' : 'Edit'}</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* ── Presets Grid ───────────────────────────────────────── */}
                <View style={styles.grid}>
                    {presets.length === 0 && !editing && (
                        <View style={styles.emptyContainer}>
                            <Text style={[styles.emptyText, { color: colors.onSurfaceVariant }]}>
                                No presets yet. Tap "+" to add your first timer!
                            </Text>
                        </View>
                    )}
                    {presets.map((preset) => {
                        const isSelected = selectedPresetId === preset.id;
                        const isPresetActive = presetId === preset.id && isActive;
                        return (
                            <TouchableOpacity
                                key={preset.id}
                                style={[
                                    styles.tile,
                                    {
                                        width: tileWidth,
                                        backgroundColor: isSelected ? colors.primary : colors.surface,
                                        opacity: editing && isPresetActive ? 0.5 : 1,
                                    },
                                ]}
                                onPress={() => handlePresetTap(preset.id)}
                                activeOpacity={0.7}
                            >
                                {editing && (
                                    <View style={[styles.deleteBadge, {
                                        backgroundColor: isPresetActive ? colors.onSurfaceVariant : colors.error
                                    }]}>
                                        <MaterialCommunityIcons name="minus" size={14} color="#fff" />
                                    </View>
                                )}
                                <Text style={[styles.tileDuration, { color: isSelected ? colors.onPrimary : colors.onSurface }]}>
                                    {presetDisplay(preset.durationSeconds)}
                                </Text>
                                {preset.label !== '' && (
                                    <Text
                                        style={[styles.tileLabel, { color: isSelected ? colors.onPrimary : colors.onSurfaceVariant }]}
                                        numberOfLines={1}
                                    >
                                        {preset.label}
                                    </Text>
                                )}
                                {isPresetActive && (
                                    <View style={[styles.activeBadge, { backgroundColor: colors.secondary }]}>
                                        <MaterialCommunityIcons name="timer-sand" size={10} color="#fff" />
                                    </View>
                                )}
                            </TouchableOpacity>
                        );
                    })}

                    {/* Add button tile - hidden when editing */}
                    {!editing && (
                        <TouchableOpacity
                            style={[styles.tile, styles.addTile, { width: tileWidth, borderColor: colors.outline }]}
                            onPress={openAddDialog}
                            activeOpacity={0.7}
                        >
                            <MaterialCommunityIcons name="plus" size={28} color={colors.primary} />
                            <Text style={[styles.addTileLabel, { color: colors.primary }]}>Add</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>

            {/* ═══════════════ ADD PRESET DIALOG ═══════════════════════ */}
            <Modal visible={showAdd} transparent animationType="fade" onRequestClose={() => setShowAdd(false)}>
                <View style={styles.dialogBackdrop}>
                    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                        <View style={[styles.dialog, { backgroundColor: colors.surface }]}>
                            <Text style={[styles.dialogTitle, { color: colors.onSurface }]}>New Preset</Text>

                            <TextInput
                                style={[styles.dialogInput, { backgroundColor: colors.surfaceVariant, color: colors.onSurface }]}
                                placeholder="Preset name (optional)"
                                placeholderTextColor={colors.onSurfaceVariant}
                                value={addName}
                                onChangeText={setAddName}
                                maxLength={30}
                            />

                            <Text style={[styles.dialogLabel, { color: colors.onSurfaceVariant }]}>Duration</Text>
                            <View style={styles.timeRow}>
                                <View style={styles.timeField}>
                                    <TextInput
                                        style={[styles.timeInput, { backgroundColor: colors.surfaceVariant, color: colors.onSurface }]}
                                        placeholder="0" placeholderTextColor={colors.onSurfaceVariant}
                                        keyboardType="number-pad" value={addH} onChangeText={setAddH}
                                        onBlur={() => setAddH(clampInt(addH, 0, 24))} maxLength={2}
                                    />
                                    <Text style={[styles.timeUnit, { color: colors.onSurfaceVariant }]}>hrs</Text>
                                </View>
                                <Text style={[styles.timeSep, { color: colors.onSurfaceVariant }]}>:</Text>
                                <View style={styles.timeField}>
                                    <TextInput
                                        style={[styles.timeInput, { backgroundColor: colors.surfaceVariant, color: colors.onSurface }]}
                                        placeholder="0" placeholderTextColor={colors.onSurfaceVariant}
                                        keyboardType="number-pad" value={addM} onChangeText={setAddM}
                                        onBlur={() => setAddM(clampInt(addM, 0, 59))} maxLength={2}
                                    />
                                    <Text style={[styles.timeUnit, { color: colors.onSurfaceVariant }]}>min</Text>
                                </View>
                                <Text style={[styles.timeSep, { color: colors.onSurfaceVariant }]}>:</Text>
                                <View style={styles.timeField}>
                                    <TextInput
                                        style={[styles.timeInput, { backgroundColor: colors.surfaceVariant, color: colors.onSurface }]}
                                        placeholder="0" placeholderTextColor={colors.onSurfaceVariant}
                                        keyboardType="number-pad" value={addS} onChangeText={setAddS}
                                        onBlur={() => setAddS(clampInt(addS, 0, 59))} maxLength={2}
                                    />
                                    <Text style={[styles.timeUnit, { color: colors.onSurfaceVariant }]}>sec</Text>
                                </View>
                            </View>

                            {addError !== '' && <Text style={[styles.dialogError, { color: colors.error }]}>{addError}</Text>}

                            <View style={styles.dialogActions}>
                                <TouchableOpacity onPress={() => setShowAdd(false)} style={styles.dialogBtn}>
                                    <Text style={[styles.dialogBtnText, { color: colors.onSurfaceVariant }]}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={handleSavePreset}
                                    style={[styles.dialogBtn, styles.dialogBtnPrimary, { backgroundColor: colors.primary }]}
                                >
                                    <Text style={[styles.dialogBtnText, { color: colors.onPrimary }]}>Save</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </KeyboardAvoidingView>
                </View>
            </Modal>

            {/* ═══════════════ DELETE CONFIRMATION DIALOG ══════════════ */}
            <Modal visible={deleteTarget !== null} transparent animationType="fade" onRequestClose={() => setDeleteTarget(null)}>
                <View style={styles.dialogBackdrop}>
                    <View style={[styles.dialog, { backgroundColor: colors.surface }]}>
                        <Text style={[styles.dialogTitle, { color: colors.onSurface }]}>Delete Preset</Text>
                        <Text style={[styles.dialogBody, { color: colors.onSurfaceVariant }]}>
                            Are you sure you want to delete "{deleteTarget?.label}"?
                        </Text>
                        <View style={styles.dialogActions}>
                            <TouchableOpacity onPress={() => setDeleteTarget(null)} style={styles.dialogBtn}>
                                <Text style={[styles.dialogBtnText, { color: colors.onSurfaceVariant }]}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={confirmDelete}
                                style={[styles.dialogBtn, styles.dialogBtnPrimary, { backgroundColor: colors.error }]}
                            >
                                <Text style={[styles.dialogBtnText, { color: '#fff' }]}>Delete</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { paddingHorizontal: SCREEN_PAD, paddingBottom: spacing.xxl },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: spacing.md, paddingBottom: spacing.sm },
    title: { fontSize: 32, fontWeight: '800' },

    timerContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xl },
    timerRing: { width: 220, height: 220, borderRadius: 110, borderWidth: 4, alignItems: 'center', justifyContent: 'center' },
    timerText: { fontSize: 40, fontWeight: '700', fontVariant: ['tabular-nums'] },
    statusText: { fontSize: 14, fontWeight: '500', marginTop: 4 },

    controls: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md, marginBottom: spacing.lg },
    controlButton: { borderRadius: 12, minWidth: 120 },

    /* ── Presets ─────────────────────────────────────────────────── */
    presetsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
    sectionTitle: { fontSize: 18, fontWeight: '700' },
    editButton: { fontSize: 15, fontWeight: '600' },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GRID_GAP, paddingHorizontal: GRID_PADDING, paddingTop: 8 },
    emptyContainer: { width: '100%', paddingVertical: spacing.xl, alignItems: 'center', justifyContent: 'center' },
    emptyText: { fontSize: 15, fontWeight: '500', textAlign: 'center', lineHeight: 22 },

    /* ── Tile ────────────────────────────────────────────────────── */
    tile: { aspectRatio: 1, borderRadius: 16, alignItems: 'center', justifyContent: 'center', padding: spacing.sm },
    tileDuration: { fontSize: 18, fontWeight: '700' },
    tileLabel: { fontSize: 12, fontWeight: '500', marginTop: 4 },
    addTile: { borderWidth: 2, borderStyle: 'dashed' },
    addTileLabel: { fontSize: 13, fontWeight: '600', marginTop: 4 },
    deleteBadge: {
        position: 'absolute', top: -6, right: -6,
        width: 22, height: 22, borderRadius: 11,
        alignItems: 'center', justifyContent: 'center',
    },
    activeBadge: {
        position: 'absolute', bottom: 6, right: 6,
        width: 18, height: 18, borderRadius: 9,
        alignItems: 'center', justifyContent: 'center',
    },

    /* ── Dialog ──────────────────────────────────────────────────── */
    dialogBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.xl },
    dialog: { width: '100%', borderRadius: 20, padding: spacing.lg },
    dialogTitle: { fontSize: 20, fontWeight: '700', marginBottom: spacing.md },
    dialogBody: { fontSize: 15, lineHeight: 22, marginBottom: spacing.lg },
    dialogLabel: { fontSize: 13, fontWeight: '600', marginBottom: spacing.xs, marginTop: spacing.sm },
    dialogInput: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: spacing.md, fontSize: 16 },
    dialogError: { fontSize: 13, fontWeight: '600', marginTop: spacing.sm },

    /* ── Time inputs row ─────────────────────────────────────────── */
    timeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    timeField: { flex: 1, alignItems: 'center' },
    timeInput: { width: '100%', borderRadius: 12, paddingVertical: 12, fontSize: 22, fontWeight: '700', textAlign: 'center', fontVariant: ['tabular-nums'] },
    timeUnit: { fontSize: 11, fontWeight: '600', marginTop: 2 },
    timeSep: { fontSize: 22, fontWeight: '700', marginBottom: 14 },

    /* ── Dialog actions ──────────────────────────────────────────── */
    dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm, marginTop: spacing.lg },
    dialogBtn: { paddingVertical: 10, paddingHorizontal: spacing.lg, borderRadius: 12 },
    dialogBtnPrimary: { minWidth: 90, alignItems: 'center' },
    dialogBtnText: { fontSize: 15, fontWeight: '600' },
});
