import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {ArithmeticWordProblemTwoStep} from '../../../types/problems.ts';
import {TwoStepStickerStory} from './two-step-sticker-story.tsx';

const firstSteps = [
    {operation: 'addition', operands: [9, 3], equation: '9 + 3 = 12',
        story: 'Mina has 9 stickers and receives 3 more stickers.',
        meaning: 'After receiving more stickers, Mina has 12 stickers.'},
    {operation: 'subtraction', operands: [15, 3], equation: '15 − 3 = 12',
        story: 'Mina has 15 stickers and gives away 3 stickers.',
        meaning: 'After giving some away, Mina has 12 stickers left.'},
    {operation: 'multiplication', operands: [4, 3], equation: '4 × 3 = 12',
        story: 'Mina opens 4 packs with 3 stickers in each pack.',
        meaning: 'Mina gets 12 stickers altogether from the packs.'},
    {operation: 'division', operands: [36, 3], equation: '36 ÷ 3 = 12',
        story: 'Mina splits 36 stickers into 3 equal shares and keeps one share.',
        meaning: 'The share Mina keeps contains 12 stickers.'}
] as const;
const secondSteps = [
    {operation: 'addition', answer: 14, equation: '12 + 2 = 14',
        story: 'Then Mina receives 2 more stickers.',
        meaning: 'After receiving more stickers at the end, Mina has 14 stickers.',
        connection: 'has before receiving more.'},
    {operation: 'subtraction', answer: 10, equation: '12 − 2 = 10',
        story: 'Then Mina gives away 2 stickers from that collection.',
        meaning: 'After the last giveaway, Mina has 10 stickers left.',
        connection: 'has before giving some away.'},
    {operation: 'multiplication', answer: 24, equation: '12 × 2 = 24',
        story: 'Then Mina swaps each of those stickers for 2 stickers of a different design.',
        meaning: 'After the swap, Mina has 24 stickers altogether.',
        connection: 'how many stickers she swaps.'},
    {operation: 'division', answer: 6, equation: '12 ÷ 2 = 6',
        story: 'Then Mina puts those stickers into 2 envelopes, with an equal number in each.',
        meaning: 'Each envelope contains 6 stickers.',
        connection: 'number of stickers she puts into the envelopes.'}
] as const;
const stories = firstSteps.flatMap(first => secondSteps.map(second => [first, second] as const));

function render(data: ArithmeticWordProblemTwoStep, task: 'interpret' | 'solve', isSolutionView: boolean) {
    const viewId = task === 'interpret' ? 'operations-story-step-meaning' : 'operations-unscaffolded-story';
    return renderToStaticMarkup(<TwoStepStickerStory data={data} task={task} isSolutionView={isSolutionView} viewId={viewId} />);
}

describe('connected sticker stories', () => {
    it.each(stories)('preserves both contextual calculations for %j and %j', (first, second) => {
        const [num1, num2] = first.operands;
        const data = {
            kind: 'two-step', num1, num2, num3: 2, intermediate: 12, answer: second.answer,
            operations: [first.operation, second.operation]
        } as const;
        const interpretationQuestion = render(data, 'interpret', false);
        const interpretationSolution = render(data, 'interpret', true);
        const solveQuestion = render(data, 'solve', false);
        const solveSolution = render(data, 'solve', true);

        for (const markup of [interpretationQuestion, interpretationSolution, solveQuestion, solveSolution]) {
            expect(markup).toContain(first.story);
            expect(markup).toContain(second.story);
        }
        for (const markup of [interpretationQuestion, interpretationSolution, solveSolution]) {
            expect(markup).toContain(first.equation);
            expect(markup).toContain(second.equation);
        }

        expect(interpretationQuestion).toContain('Explain in words what each result counts and why the first is needed for the second calculation.');
        expect(interpretationQuestion).not.toContain('data-role="result-meaning"');
        expect(interpretationQuestion).not.toContain('data-role="step-connection"');
        expect(interpretationSolution).toContain(first.meaning);
        expect(interpretationSolution).toContain(second.meaning);
        expect(interpretationSolution).toContain(second.connection);

        expect(solveQuestion).toContain(second.operation === 'division'
            ? 'How many stickers are in each envelope?'
            : 'How many stickers does Mina have at the end?');
        expect(solveQuestion).not.toContain('data-role="calculation"');
        expect(solveQuestion).not.toContain('data-role="story-answer"');
        expect(solveSolution).toContain(second.meaning);
    });

    it('keeps the referent and singular units even when both divisions produce one sticker', () => {
        const data = {
            kind: 'two-step', num1: 2, num2: 2, num3: 1, intermediate: 1, answer: 1,
            operations: ['division', 'division']
        } as const;
        const solution = render(data, 'interpret', true);
        expect(solution).toContain('keeps one share');
        expect(solution).toContain('1 envelope');
        expect(solution).toContain('The share Mina keeps contains 1 sticker.');
        expect(solution).toContain('Each envelope contains 1 sticker.');
    });

    it('rejects a disconnected intermediate value', () => {
        const data = {
            kind: 'two-step', num1: 9, num2: 3, num3: 2, intermediate: 11, answer: 13,
            operations: ['addition', 'addition']
        } as const;
        expect(() => render(data, 'solve', false)).toThrow('The intermediate and final quantities must match the two operations.');
    });
});
