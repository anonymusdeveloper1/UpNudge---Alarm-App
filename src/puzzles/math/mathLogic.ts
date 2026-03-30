export type MathOperator = '+' | '-';

export interface MathQuestion {
    num1: number;
    num2: number;
    operator: MathOperator;
    correctAnswer: number;
}

export interface MathDifficultyOptions {
    minNumber?: number;
    maxNumber?: number;
    allowNegativeResult?: boolean;
}

/**
 * Returns a random integer between min and max (inclusive)
 */
function randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates a single math question based on difficulty settings.
 * Pure function.
 */
export function generateQuestion(options?: MathDifficultyOptions): MathQuestion {
    const min = options?.minNumber ?? 1;
    const max = options?.maxNumber ?? 20;
    const allowNegative = options?.allowNegativeResult ?? false;

    let num1 = randomInt(min, max);
    let num2 = randomInt(min, max);

    const operators: MathOperator[] = ['+', '-'];
    const operator = operators[Math.floor(Math.random() * operators.length)];

    // If negative results aren't allowed, ensure num1 >= num2 for subtraction
    if (operator === '-' && !allowNegative && num1 < num2) {
        const temp = num1;
        num1 = num2;
        num2 = temp;
    }

    const correctAnswer = operator === '+' ? num1 + num2 : num1 - num2;

    return {
        num1,
        num2,
        operator,
        correctAnswer
    };
}

/**
 * Validates a user's answer against a question.
 * Pure function.
 */
export function validateAnswer(question: MathQuestion, userAnswer: number): boolean {
    return question.correctAnswer === userAnswer;
}
