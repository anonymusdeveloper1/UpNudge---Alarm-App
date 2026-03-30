import React from 'react';

/** Unique identifier for a puzzle type */
export type PuzzleId = 'math' | 'memory' | 'drop-and-clear' | string;

/**
 * The standard interface every puzzle component must accept.
 * The session contains the active game state and methods to interact with it.
 */
export interface PuzzleSession<TState = any, TAnswer = any> {
    /** The active state of the puzzle (e.g., current math equation, grid layout) */
    state: TState;
    /** The prompt or instruction shown to the user */
    prompt: string;
    /** Submit an answer or action to the session */
    submit: (answer: TAnswer) => Promise<{ success: boolean; error?: string }>;
    /** Optional method to reset the puzzle state */
    reset?: () => void;
}

/** Props passed down to the actual puzzle React component */
export interface PuzzleProps<TState = any, TAnswer = any> {
    /** The active puzzle session */
    session: PuzzleSession<TState, TAnswer>;
    /** Callback fired when the puzzle is successfully solved */
    onSolved: () => void;
}

/**
 * Definition of a puzzle module that can be registered in the engine.
 */
export interface PuzzleModule<TOptions = any, TState = any, TAnswer = any> {
    /** Unique ID used to reference this puzzle in settings and DB */
    id: PuzzleId;
    /** Human-readable title */
    title: string;
    /** Short description of how the puzzle works */
    description: string;
    /** Optional tags for capabilities (e.g., requires camera, motion, audio) */
    capabilities?: string[];

    /** 
     * Factory function that initializes a new session of this puzzle.
     * Often used to generate the initial puzzle state (e.g. random math problem).
     */
    createSession: (options?: TOptions) => PuzzleSession<TState, TAnswer>;

    /** 
     * The React component that renders the puzzle UI. 
     * It receives the session and the onSolved callback.
     */
    Component: React.FC<PuzzleProps<TState, TAnswer>>;
}
