/**
 * Hook that wires up native timer events to the Zustand store.
 * Call this ONCE at the app root (e.g., _layout.tsx).
 *
 * Three sync triggers:
 * 1. Cold start (useEffect mount) — syncFromNative()
 * 2. AppState foreground — syncFromNative() when app returns from background
 * 3. 1-second tick interval — cosmetic only, re-derives from endAtEpochMs
 */
import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useTimerStore } from '../stores/timerStore';
import { addTimerListener, TimerEventName, TimerSubscription } from './timerNative';

export function useTimerEvents() {
    const store = useTimerStore;
    const tickIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        // 1. Sync from native on mount (cold start restore)
        store.getState().syncFromNative();

        // 2. Subscribe to all native events
        const subscriptions: TimerSubscription[] = [];

        const on = (event: TimerEventName, handler: (data: any) => void) => {
            subscriptions.push(addTimerListener(event, handler));
        };

        on('timerStarted', (data) => store.getState()._handleStarted(data));
        on('timerPaused', (data) => store.getState()._handlePaused(data));
        on('timerResumed', (data) => store.getState()._handleResumed(data));
        on('timerReset', () => store.getState()._handleReset());
        on('timerFinished', (data) => store.getState()._handleFinished(data));
        on('timerTick', (data) => store.getState()._handleTick(data));
        on('timerStateRestored', (data) => store.getState()._handleStateRestored(data));

        // 3. AppState listener — sync when app returns to foreground
        const handleAppState = (nextState: AppStateStatus) => {
            if (nextState === 'active') {
                store.getState().syncFromNative();
            }
        };
        const appStateSubscription = AppState.addEventListener('change', handleAppState);

        // 4. Start a 1-second JS interval for smooth UI ticks
        //    This ONLY re-derives remainingSeconds from endAtEpochMs
        tickIntervalRef.current = setInterval(() => {
            store.getState()._tickFromEndAt();
        }, 1000);

        return () => {
            // Cleanup
            subscriptions.forEach(sub => sub.remove());
            appStateSubscription.remove();
            if (tickIntervalRef.current) {
                clearInterval(tickIntervalRef.current);
            }
        };
    }, []);
}
