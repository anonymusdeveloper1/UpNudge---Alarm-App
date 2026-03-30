import { PuzzleModule } from './types';
import { getPuzzleById, getDefaultPuzzle } from './registry';

/**
 * Determines which puzzle module to show when an alarm rings.
 * Currently returns the Math puzzle by default, but is structured to easily 
 * support fetching user preferences or alarm-specific puzzle configs later.
 * 
 * @param alarmId The ID of the alarm that is ringing
 * @param preferredPuzzleId Optional ID of a specific puzzle requested
 * @returns The PuzzleModule to instantiate
 */
export function pickPuzzleForAlarm(alarmId: string, preferredPuzzleId?: string): PuzzleModule {
    // 1. If a specific puzzle was requested, try to use it
    if (preferredPuzzleId) {
        const puzzle = getPuzzleById(preferredPuzzleId);
        if (puzzle) return puzzle;
    }

    // 2. TODO: If no puzzle was explicitly passed, we could read local settings
    // or the Room DB alarm record to see what puzzle this alarm is configured for.

    // 3. Fallback to default puzzle (Math)
    return getDefaultPuzzle();
}
