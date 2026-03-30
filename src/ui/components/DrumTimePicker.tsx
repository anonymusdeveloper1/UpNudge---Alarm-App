import React, { useRef, useCallback, useEffect, useState } from 'react';
import {
    View, StyleSheet, ScrollView, TouchableOpacity,
    NativeSyntheticEvent, NativeScrollEvent,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useAppTheme, spacing } from '../theme';

const ITEM_HEIGHT = 72;

interface DrumColumnProps {
    values: (string | number)[];
    selectedIndex: number;
    onIndexChange: (i: number) => void;
    accentColor: string;
    fadedColor: string;
}

function DrumColumn({ values, selectedIndex, onIndexChange, accentColor, fadedColor }: DrumColumnProps) {
    const scrollRef = useRef<ScrollView>(null);
    const didMount = useRef(false);
    const isScrolling = useRef(false);
    // Track visible center for real-time highlighting
    const [visibleIndex, setVisibleIndex] = useState(selectedIndex);

    // Initial scroll to selected position (no animation, once)
    useEffect(() => {
        const t = setTimeout(() => {
            scrollRef.current?.scrollTo({ y: selectedIndex * ITEM_HEIGHT, animated: false });
            didMount.current = true;
        }, 80);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Sync scroll when selectedIndex changes externally (e.g. AM/PM toggle)
    useEffect(() => {
        if (didMount.current && !isScrolling.current) {
            scrollRef.current?.scrollTo({ y: selectedIndex * ITEM_HEIGHT, animated: true });
            setVisibleIndex(selectedIndex);
        }
    }, [selectedIndex]);

    // Real-time tracking for visual highlight
    const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const y = e.nativeEvent.contentOffset.y;
        const idx = Math.round(y / ITEM_HEIGHT);
        const clamped = Math.max(0, Math.min(idx, values.length - 1));
        setVisibleIndex(clamped);
    }, [values.length]);

    const handleScrollBegin = useCallback(() => {
        isScrolling.current = true;
    }, []);

    // Only commit on momentum end — snapToInterval handles the snap
    const handleMomentumEnd = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
        isScrolling.current = false;
        const y = e.nativeEvent.contentOffset.y;
        const idx = Math.round(y / ITEM_HEIGHT);
        const clamped = Math.max(0, Math.min(idx, values.length - 1));
        setVisibleIndex(clamped);
        onIndexChange(clamped);
    }, [values.length, onIndexChange]);

    // If the user lifts their finger and there's no momentum, snapToInterval
    // won't fire onMomentumScrollEnd. Handle that case:
    const handleDragEnd = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
        // Check if momentum will follow — if velocity is near zero, commit now
        const vel = e.nativeEvent.velocity?.y ?? 0;
        if (Math.abs(vel) < 0.1) {
            isScrolling.current = false;
            const y = e.nativeEvent.contentOffset.y;
            const idx = Math.round(y / ITEM_HEIGHT);
            const clamped = Math.max(0, Math.min(idx, values.length - 1));
            setVisibleIndex(clamped);
            onIndexChange(clamped);
        }
    }, [values.length, onIndexChange]);

    const handleTap = useCallback((index: number) => {
        onIndexChange(index);
        setVisibleIndex(index);
        scrollRef.current?.scrollTo({ y: index * ITEM_HEIGHT, animated: true });
    }, [onIndexChange]);

    return (
        <View style={styles.columnContainer}>
            <ScrollView
                ref={scrollRef}
                showsVerticalScrollIndicator={false}
                snapToInterval={ITEM_HEIGHT}
                decelerationRate="fast"
                onScroll={handleScroll}
                onScrollBeginDrag={handleScrollBegin}
                onScrollEndDrag={handleDragEnd}
                onMomentumScrollEnd={handleMomentumEnd}
                contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
                style={styles.column}
                scrollEventThrottle={16}
                nestedScrollEnabled
            >
                {values.map((val, i) => {
                    const dist = Math.abs(i - visibleIndex);
                    const isCenter = dist === 0;
                    const isAdj = dist === 1;

                    return (
                        <TouchableOpacity
                            key={i}
                            onPress={() => handleTap(i)}
                            style={[styles.item, { height: ITEM_HEIGHT }]}
                            activeOpacity={0.6}
                        >
                            <Text
                                style={[
                                    styles.itemText,
                                    {
                                        color: isCenter ? accentColor : fadedColor,
                                        fontSize: isCenter ? 56 : isAdj ? 34 : 26,
                                        fontWeight: isCenter ? '700' : '400',
                                        opacity: isCenter ? 1 : isAdj ? 0.35 : 0.12,
                                    },
                                ]}
                            >
                                {typeof val === 'number' ? String(val).padStart(2, '0') : val}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
}

/* ──────────────────────────────────── */

interface DrumTimePickerProps {
    hour: number;
    minute: number;
    use24Hour: boolean;
    onHourChange: (h: number) => void;
    onMinuteChange: (m: number) => void;
}

export default function DrumTimePicker({ hour, minute, use24Hour, onHourChange, onMinuteChange }: DrumTimePickerProps) {
    const { colors } = useAppTheme();

    const isPM = hour >= 12;

    const hourValues = use24Hour
        ? Array.from({ length: 24 }, (_, i) => i)
        : Array.from({ length: 12 }, (_, i) => i + 1);

    const minuteValues = Array.from({ length: 60 }, (_, i) => i);

    const displayHour = use24Hour ? hour : (hour % 12 === 0 ? 12 : hour % 12);
    const hourIndex = use24Hour ? hour : hourValues.indexOf(displayHour);

    const handleHourChange = useCallback((i: number) => {
        if (use24Hour) {
            onHourChange(i);
        } else {
            const newH12 = hourValues[i] as number;
            const newH24 = isPM ? (newH12 === 12 ? 12 : newH12 + 12) : (newH12 === 12 ? 0 : newH12);
            onHourChange(newH24);
        }
    }, [use24Hour, isPM, hourValues, onHourChange]);

    const toggleAmPm = useCallback((pm: boolean) => {
        if (pm && hour < 12) onHourChange(hour + 12);
        else if (!pm && hour >= 12) onHourChange(hour - 12);
    }, [hour, onHourChange]);

    return (
        <View style={styles.container}>
            {!use24Hour && (
                <View style={styles.amPmRow}>
                    <TouchableOpacity onPress={() => toggleAmPm(false)} style={styles.amPmButton}>
                        <Text style={[styles.amPmText, {
                            color: !isPM ? colors.primary : colors.onSurfaceVariant,
                            fontWeight: !isPM ? '700' : '400',
                        }]}>AM</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => toggleAmPm(true)} style={styles.amPmButton}>
                        <Text style={[styles.amPmText, {
                            color: isPM ? colors.primary : colors.onSurfaceVariant,
                            fontWeight: isPM ? '700' : '400',
                        }]}>PM</Text>
                    </TouchableOpacity>
                </View>
            )}

            <View style={styles.drumsRow}>
                <DrumColumn
                    values={hourValues}
                    selectedIndex={hourIndex}
                    onIndexChange={handleHourChange}
                    accentColor={colors.primary}
                    fadedColor={colors.onSurfaceVariant}
                />
                <Text style={[styles.colon, { color: colors.primary }]}>:</Text>
                <DrumColumn
                    values={minuteValues}
                    selectedIndex={minute}
                    onIndexChange={onMinuteChange}
                    accentColor={colors.primary}
                    fadedColor={colors.onSurfaceVariant}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.md,
    },
    amPmRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: spacing.xl,
        paddingTop: spacing.md,
        paddingBottom: spacing.sm,
    },
    amPmButton: {
        paddingHorizontal: spacing.md,
    },
    amPmText: {
        fontSize: 18,
        letterSpacing: 0.5,
    },
    drumsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: ITEM_HEIGHT * 3,
    },
    columnContainer: {
        height: ITEM_HEIGHT * 3,
        width: 110,
        overflow: 'hidden',
    },
    column: {
        flex: 1,
    },
    item: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    itemText: {
        fontVariant: ['tabular-nums'],
    },
    colon: {
        fontSize: 54,
        fontWeight: '700',
        paddingHorizontal: 8,
    },
});
