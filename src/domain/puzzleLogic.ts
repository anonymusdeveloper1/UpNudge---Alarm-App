import { Operator, PuzzleTask } from './types';

const OPERATORS: Operator[] = ['+', '-', '×'];

function randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generatePuzzle(): PuzzleTask {
    const operator = OPERATORS[randomInt(0, OPERATORS.length - 1)];
    let operand1: number;
    let operand2: number;
    let correctAnswer: number;

    switch (operator) {
        case '+':
            operand1 = randomInt(10, 50);
            operand2 = randomInt(10, 50);
            correctAnswer = operand1 + operand2;
            break;
        case '-':
            operand1 = randomInt(20, 80);
            operand2 = randomInt(5, operand1 - 1); // ensure positive result
            correctAnswer = operand1 - operand2;
            break;
        case '×':
            operand1 = randomInt(2, 12);
            operand2 = randomInt(2, 12);
            correctAnswer = operand1 * operand2;
            break;
    }

    return {
        operand1,
        operand2,
        operator,
        correctAnswer,
        display: `${operand1} ${operator} ${operand2} = ?`,
    };
}

export function checkAnswer(puzzle: PuzzleTask, userAnswer: number): boolean {
    return userAnswer === puzzle.correctAnswer;
}
