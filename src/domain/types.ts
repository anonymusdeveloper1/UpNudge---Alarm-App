// ─── Alarm ────────────────────────────────────────────────────────────────────
export interface Alarm {
    id: string;
    hour: number;           // 0-23
    minute: number;         // 0-59
    label: string;
    enabled: boolean;
    repeatDays: number[];   // 0 = Sun, 1 = Mon, ... 6 = Sat  (empty = one-shot)
    snoozeAllowed: boolean;
    notificationIds: string[];
    soundUri?: string;      // custom sound file URI
    soundName?: string;     // display name of the sound file
}

export const MAX_ALARMS = 5;

export const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

// ─── Timer Preset ─────────────────────────────────────────────────────────────
export interface TimerPreset {
    id: string;
    durationSeconds: number;
    label: string;
}

// ─── Puzzle ───────────────────────────────────────────────────────────────────
export type Operator = '+' | '-' | '×';

export interface PuzzleTask {
    operand1: number;
    operand2: number;
    operator: Operator;
    correctAnswer: number;
    display: string; // e.g. "12 + 7 = ?"
}

// ─── Task type (for Tasks screen) ─────────────────────────────────────────────
export interface TaskType {
    id: string;
    name: string;
    description: string;
    icon: string; // MaterialCommunityIcons name
}

export const AVAILABLE_TASKS: TaskType[] = [
    {
        id: 'puzzle',
        name: 'Math Puzzle',
        description: 'Solve a random arithmetic problem to dismiss your alarm. Quick mental math to wake your brain up!',
        icon: 'calculator-variant',
    },
];
