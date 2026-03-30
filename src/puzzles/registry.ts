import { PuzzleId, PuzzleModule } from './types';
import { MathPuzzleModule } from './math/mathModule';

/** 
 * Internal registry storing all available puzzles.
 * To add a new puzzle to the app, import it and add it to this array.
 */
const registry: PuzzleModule[] = [
    MathPuzzleModule,
    // Add future puzzles here
];

/** Get an array of all registered puzzles */
export function getAllPuzzles(): PuzzleModule[] {
    return registry;
}

/** Find a puzzle by its unique ID */
export function getPuzzleById(id: PuzzleId): PuzzleModule | undefined {
    return registry.find(p => p.id === id);
}

/** Get the default fallback puzzle (currently Math) */
export function getDefaultPuzzle(): PuzzleModule {
    // If math is somehow missing, return the first one, or throw
    const puzzle = getPuzzleById('math') || registry[0];
    if (!puzzle) throw new Error("No puzzles registered in the system!");
    return puzzle;
}

