import { create } from 'zustand';

interface StopwatchState {
    elapsed: number;     // milliseconds
    isRunning: boolean;
    laps: number[];      // lap timestamps in ms (elapsed at moment of lap)
    startTime: number;   // Date.now() when started
    accumulated: number; // ms accumulated before last pause

    start: () => void;
    pause: () => void;
    reset: () => void;
    lap: () => void;
    tick: () => void;
}

export const useStopwatchStore = create<StopwatchState>((set, get) => ({
    elapsed: 0,
    isRunning: false,
    laps: [],
    startTime: 0,
    accumulated: 0,

    start: () => {
        set({ isRunning: true, startTime: Date.now() });
    },

    pause: () => {
        const { elapsed } = get();
        set({ isRunning: false, accumulated: elapsed });
    },

    reset: () => {
        set({ elapsed: 0, isRunning: false, laps: [], startTime: 0, accumulated: 0 });
    },

    lap: () => {
        const { elapsed, laps } = get();
        set({ laps: [...laps, elapsed] });
    },

    tick: () => {
        const { isRunning, startTime, accumulated } = get();
        if (isRunning) {
            set({ elapsed: accumulated + (Date.now() - startTime) });
        }
    },
}));
