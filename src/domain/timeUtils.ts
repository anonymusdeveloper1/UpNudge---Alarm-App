/**
 * Format hour/minute into a display string.
 * @param use24Hour - if true → "14:30", if false → "2:30 PM"
 */
export function formatTime(hour: number, minute: number, use24Hour = true): string {
    const mm = minute.toString().padStart(2, '0');
    if (use24Hour) {
        return `${hour.toString().padStart(2, '0')}:${mm}`;
    }
    const period = hour >= 12 ? 'PM' : 'AM';
    const h12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${h12}:${mm} ${period}`;
}


/**
 * Format total seconds into "HH:MM:SS" for countdown timer.
 */
export function formatCountdown(totalSeconds: number): string {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format elapsed milliseconds into "MM:SS.cc" for stopwatch.
 */
export function formatStopwatch(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    const centiseconds = Math.floor((ms % 1000) / 10);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
}

/**
 * Calculate the next Date an alarm should fire for a given hour/minute
 * and optional repeat days.
 *
 * If repeatDays is empty → fires at the next occurrence of hour:minute today or tomorrow.
 * If repeatDays is provided → fires on the next matching day of the week.
 */
export function getNextAlarmDate(hour: number, minute: number, repeatDays: number[]): Date {
    const now = new Date();
    const todayDay = now.getDay(); // 0=Sun

    if (repeatDays.length === 0) {
        // One-shot: today if still in the future, else tomorrow
        const target = new Date(now);
        target.setHours(hour, minute, 0, 0);
        if (target <= now) {
            target.setDate(target.getDate() + 1);
        }
        return target;
    }

    // Repeating: find the nearest matching day
    for (let offset = 0; offset < 7; offset++) {
        const candidateDay = (todayDay + offset) % 7;
        if (repeatDays.includes(candidateDay)) {
            const target = new Date(now);
            target.setDate(now.getDate() + offset);
            target.setHours(hour, minute, 0, 0);
            if (target > now) {
                return target;
            }
        }
    }

    // Fallback: next week's first matching day
    for (let offset = 1; offset <= 7; offset++) {
        const candidateDay = (todayDay + offset) % 7;
        if (repeatDays.includes(candidateDay)) {
            const target = new Date(now);
            target.setDate(now.getDate() + offset);
            target.setHours(hour, minute, 0, 0);
            return target;
        }
    }

    // Should never reach here, but fallback to tomorrow
    const fallback = new Date(now);
    fallback.setDate(fallback.getDate() + 1);
    fallback.setHours(hour, minute, 0, 0);
    return fallback;
}

/**
 * Generate a unique ID.
 */
export function generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}
