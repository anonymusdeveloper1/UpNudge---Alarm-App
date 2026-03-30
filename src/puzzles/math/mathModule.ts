import { PuzzleModule, PuzzleSession } from '../types';
import { generateQuestion, validateAnswer, MathQuestion } from './mathLogic';
import { MathPuzzleView } from './MathPuzzleView';

export interface MathSessionState {
    currentQuestion: MathQuestion;
    questionsSolved: number;
    requiredQuestions: number;
}

export interface MathModuleOptions {
    requiredQuestions?: number;
    minNumber?: number;
    maxNumber?: number;
    allowNegativeResult?: boolean;
}

/**
 * The Math Puzzle Module.
 * Requires the user to correctly solve N math problems in a row to dismiss the alarm.
 */
export const MathPuzzleModule: PuzzleModule<MathModuleOptions, MathSessionState, number> = {
    id: 'math',
    title: 'Mental Math',
    description: 'Solve arithmetic problems to wake up your brain. Requires 2 correct answers in a row by default.',
    capabilities: ['input', 'math'],

    createSession: (options?: MathModuleOptions): PuzzleSession<MathSessionState, number> => {
        const requiredQuestions = options?.requiredQuestions ?? 2;

        const state: MathSessionState = {
            currentQuestion: generateQuestion(options),
            questionsSolved: 0,
            requiredQuestions,
        };

        return {
            state,
            prompt: `Solve ${requiredQuestions} math problems in a row!`,
            submit: async (userAnswer: number) => {
                const isCorrect = validateAnswer(state.currentQuestion, userAnswer);

                if (isCorrect) {
                    state.questionsSolved += 1;

                    if (state.questionsSolved >= state.requiredQuestions) {
                        return { success: true };
                    } else {
                        // Generate the next question internally
                        state.currentQuestion = generateQuestion(options);
                        return { success: false }; // Not finished yet, but no error
                    }
                } else {
                    // Reset progress on failure
                    state.questionsSolved = 0;
                    state.currentQuestion = generateQuestion(options); // new question to prevent guessing
                    return { success: false, error: 'Incorrect! Progress reset to 0.' };
                }
            }
        };
    },

    Component: MathPuzzleView
};
