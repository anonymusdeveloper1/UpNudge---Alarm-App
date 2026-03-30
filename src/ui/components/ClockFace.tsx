import React, { useMemo } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Text } from 'react-native-paper';
import { useAppTheme, spacing } from '../theme';

interface ClockFaceProps {
    hour: number;
    minute: number;
    onTimeChange?: (hour: number, minute: number) => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SIZE = Math.min(SCREEN_WIDTH * 0.72, 280);
const CENTER = SIZE / 2;
const RADIUS = CENTER - 16;
const TRACK_THICKNESS = 22;

// Convert polar to cartesian
function polar(angleDeg: number, r: number) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
        x: CENTER + r * Math.cos(rad),
        y: CENTER + r * Math.sin(rad),
    };
}

export default function ClockFace({ hour, minute }: ClockFaceProps) {
    const { colors } = useAppTheme();

    // Hour angle on the 12-hour dial (0 = 12 o'clock, 360 = full circle)
    const hourAngle = ((hour % 12) / 12) * 360 + (minute / 60) * 30;

    // Number positions (1-12)
    const numbers = useMemo(() => {
        return [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n, i) => {
            const pos = polar(i * 30, RADIUS - 28);
            return { n, ...pos };
        });
    }, []);

    // Hand tip
    const handTip = polar(hourAngle, RADIUS - TRACK_THICKNESS - 8);

    // Which number is "active" (closest to hand)
    const activeNum = hour % 12 === 0 ? 12 : hour % 12;

    return (
        <View style={styles.wrapper}>
            <View style={[styles.dial, { width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor: colors.surface, borderColor: colors.outline }]}>
                {/* Grey track ring */}
                <View style={[
                    styles.trackRing,
                    {
                        width: SIZE - 2,
                        height: SIZE - 2,
                        borderRadius: (SIZE - 2) / 2,
                        borderWidth: TRACK_THICKNESS,
                        borderColor: colors.surfaceVariant,
                    }
                ]} />

                {/* Green arc overlay — rendered as a rotated border on one side */}
                {hourAngle > 0 && (
                    <GreenArc angleDeg={hourAngle} size={SIZE} trackThickness={TRACK_THICKNESS} color={colors.primary} />
                )}

                {/* Hour numbers */}
                {numbers.map(({ n, x, y }) => (
                    <View key={n} style={[styles.numContainer, { left: x - 14, top: y - 14 }]}>
                        <Text
                            style={[
                                styles.numText,
                                { color: activeNum === n ? colors.primary : colors.onSurfaceVariant },
                                activeNum === n && styles.numTextActive,
                            ]}
                        >
                            {n}
                        </Text>
                    </View>
                ))}

                {/* Clock hand */}
                <ClockHand angleDeg={hourAngle} size={SIZE} color={colors.primary} tipX={handTip.x} tipY={handTip.y} />

                {/* Center dot */}
                <View style={[styles.centerDot, { backgroundColor: colors.primary }]} />
            </View>
        </View>
    );
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function GreenArc({ angleDeg, size, trackThickness, color }: { angleDeg: number; size: number; trackThickness: number; color: string }) {
    // We simulate the arc by stacking two half-rings
    const clipped = Math.min(angleDeg, 360);
    const r = (size - 2) / 2;

    // For angles <= 180 we show right-half ring
    // For > 180 we show full right half + rotated left half
    const rightDeg = Math.min(clipped, 180);
    const leftDeg = Math.max(clipped - 180, 0);

    return (
        <View style={[StyleSheet.absoluteFillObject, { borderRadius: size / 2, overflow: 'hidden' }]} pointerEvents="none">
            {/* Right half */}
            <View style={{ position: 'absolute', width: size / 2, height: size, right: 0, overflow: 'hidden' }}>
                <View style={[
                    {
                        position: 'absolute',
                        width: size,
                        height: size,
                        borderRadius: size / 2,
                        borderWidth: trackThickness,
                        borderColor: 'transparent',
                        borderRightColor: color,
                        borderBottomColor: rightDeg >= 90 ? color : 'transparent',
                        transform: [{ rotate: '-90deg' }],
                    }
                ]} />
            </View>

            {/* Left half (only shown when angle > 180) */}
            {leftDeg > 0 && (
                <View style={{ position: 'absolute', width: size / 2, height: size, left: 0, overflow: 'hidden' }}>
                    <View style={[
                        {
                            position: 'absolute',
                            width: size,
                            height: size,
                            right: 0,
                            borderRadius: size / 2,
                            borderWidth: trackThickness,
                            borderColor: 'transparent',
                            borderLeftColor: color,
                            borderBottomColor: leftDeg >= 90 ? color : 'transparent',
                            transform: [{ rotate: `${90 - (180 - leftDeg)}deg` }],
                        }
                    ]} />
                </View>
            )}
        </View>
    );
}

function ClockHand({ angleDeg, size, color, tipX, tipY }: { angleDeg: number; size: number; color: string; tipX: number; tipY: number }) {
    const len = Math.sqrt(Math.pow(tipX - size / 2, 2) + Math.pow(tipY - size / 2, 2));
    return (
        <View
            pointerEvents="none"
            style={{
                position: 'absolute',
                left: size / 2 - 2,
                top: size / 2 - len,
                width: 4,
                height: len,
                borderRadius: 2,
                backgroundColor: color,
                transformOrigin: 'bottom center',
                transform: [{ rotate: `${angleDeg}deg` }],
            }}
        />
    );
}

const styles = StyleSheet.create({
    wrapper: {
        alignItems: 'center',
        marginVertical: spacing.lg,
    },
    dial: {
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
    },
    trackRing: {
        position: 'absolute',
    },
    numContainer: {
        position: 'absolute',
        width: 28,
        height: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },
    numText: {
        fontSize: 13,
        fontWeight: '500',
    },
    numTextActive: {
        fontSize: 14,
        fontWeight: '700',
    },
    centerDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        position: 'absolute',
    },
});
