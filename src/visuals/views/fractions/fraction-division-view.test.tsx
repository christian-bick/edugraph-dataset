import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import type {FractionDivisionRelationProblem} from '../../../types/problems.ts';
import {GeneralFractionDivisionBody, type GeneralFractionDivisionTask} from './fraction-division-view.tsx';

const data: FractionDivisionRelationProblem = {
    kind: 'fraction-division-relation', operandProfile: 'fraction-by-fraction',
    dividend: {numerator: 7, denominator: 6}, divisor: {numerator: 3, denominator: 4},
    quotient: {numerator: 14, denominator: 9}, reciprocal: {numerator: 4, denominator: 3}, reciprocalProduct: {numerator: 28, denominator: 18},
    inverse: {quotientFactor: {numerator: 14, denominator: 9}, divisorFactor: {numerator: 3, denominator: 4}, reconstructedDividend: {numerator: 7, denominator: 6}},
    model: {kind: 'common-unit-groups', ticksPerWhole: 12, dividendTicks: 14, divisorTicks: 9, completeGroups: 1,
        remainderTicks: 5, fractionalGroup: {numerator: 5, denominator: 9}, coverageTicks: 18,
        groups: [{startTick: 0, endTick: 9, filledTicks: 9}, {startTick: 9, endTick: 18, filledTicks: 5}]},
    context: {kind: 'sharing', material: 'juice', measureUnit: 'liter', groupUnit: 'batch',
        totalMeasure: {numerator: 7, denominator: 6}, groupCount: {numerator: 3, denominator: 4}, measurePerGroup: {numerator: 14, denominator: 9}},
    equationWitness: {firstFactor: {numerator: 3, denominator: 4}, secondFactor: {numerator: 14, denominator: 9}, product: {numerator: 7, denominator: 6}},
    multiplicationWitness: {unreducedProduct: {numerator: 42, denominator: 36}, reconstructedDividend: {numerator: 7, denominator: 6}}
};
const render = (task: GeneralFractionDivisionTask, solution: boolean, problem = data): string =>
    renderToStaticMarkup(<GeneralFractionDivisionBody data={problem} isSolutionView={solution} task={task} />);
const text = (markup: string): string => markup.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
const answerBlanks = (markup: string): number => [...markup.matchAll(/data-response="answer-blank"/g)].length;

const belowOne: FractionDivisionRelationProblem = {
    kind: 'fraction-division-relation', operandProfile: 'fraction-by-fraction',
    dividend: {numerator: 1, denominator: 2}, divisor: {numerator: 3, denominator: 2},
    quotient: {numerator: 1, denominator: 3}, reciprocal: {numerator: 2, denominator: 3},
    reciprocalProduct: {numerator: 2, denominator: 6},
    inverse: {quotientFactor: {numerator: 1, denominator: 3}, divisorFactor: {numerator: 3, denominator: 2},
        reconstructedDividend: {numerator: 1, denominator: 2}},
    model: {kind: 'common-unit-groups', ticksPerWhole: 2, dividendTicks: 1, divisorTicks: 3,
        completeGroups: 0, remainderTicks: 1, fractionalGroup: {numerator: 1, denominator: 3}, coverageTicks: 3,
        groups: [{startTick: 0, endTick: 3, filledTicks: 1}]},
    context: {kind: 'sharing', material: 'juice', measureUnit: 'liter', groupUnit: 'batch',
        totalMeasure: {numerator: 1, denominator: 2}, groupCount: {numerator: 3, denominator: 2},
        measurePerGroup: {numerator: 1, denominator: 3}}
};

const exactPositive: FractionDivisionRelationProblem = {
    kind: 'fraction-division-relation', operandProfile: 'fraction-by-fraction',
    dividend: {numerator: 4, denominator: 2}, divisor: {numerator: 2, denominator: 2},
    quotient: {numerator: 2, denominator: 1}, reciprocal: {numerator: 2, denominator: 2},
    reciprocalProduct: {numerator: 8, denominator: 4},
    inverse: {quotientFactor: {numerator: 2, denominator: 1}, divisorFactor: {numerator: 2, denominator: 2},
        reconstructedDividend: {numerator: 4, denominator: 2}},
    model: {kind: 'common-unit-groups', ticksPerWhole: 2, dividendTicks: 4, divisorTicks: 2,
        completeGroups: 2, remainderTicks: 0, fractionalGroup: {numerator: 0, denominator: 1}, coverageTicks: 4,
        groups: [{startTick: 0, endTick: 2, filledTicks: 2}, {startTick: 2, endTick: 4, filledTicks: 2}]},
    context: {kind: 'sharing', material: 'juice', measureUnit: 'liter', groupUnit: 'batch',
        totalMeasure: {numerator: 4, denominator: 2}, groupCount: {numerator: 2, denominator: 2},
        measurePerGroup: {numerator: 2, denominator: 1}}
};

describe('general fraction division task projections', () => {
    it.each(['division-execution', 'division-interpretation', 'division-inverse-explanation',
        'division-story-creation', 'division-word-problem', 'division-model-construction'] as const)(
        '%s assesses complete-group count and omits a needless zero reference', task => {
            expect(render(task, false)).toContain('Use the count of complete divisor-sized groups');
            expect(text(render(task, true))).toContain('1 complete divisor-sized group');
            for (const solution of [false, true]) {
                expect(render(task, solution)).not.toMatch(/<text[^>]*x="32"[^>]*>0<\/text>/);
                expect(render(task, solution, belowOne)).toMatch(/<text[^>]*x="32"[^>]*>0<\/text>/);
                expect(render(task, solution, exactPositive)).not.toMatch(/<text[^>]*x="32"[^>]*>0<\/text>/);
            }
            expect(text(render(task, true, belowOne))).toContain('0 complete divisor-sized groups');
            expect(text(render(task, true, exactPositive))).toContain('2 complete divisor-sized groups');
            expect(text(render(task, true, exactPositive))).not.toContain('0 of');
        });

    it('shows a truthful fractional last group without rounding it into a complete group', () => {
        const question = render('division-execution', false);
        const solution = render('division-execution', true);
        expect(text(question)).toContain('(7/6) ÷ (3/4) =');
        expect(answerBlanks(question)).toBe(2);
        expect(question).not.toContain('14/9');
        expect(question).not.toContain('5/9');
        const groupWidths = [...question.matchAll(/<rect[^>]* y="147" width="([^"]+)"/g)].map(match => Number(match[1]));
        expect(groupWidths).toHaveLength(4);
        expect(groupWidths[3]! / groupWidths[2]!).toBeCloseTo(5 / 9, 12);
        expect(text(solution)).toContain('1 complete divisor-sized group and 5/9 of another group (5 of its 9 equal ticks)');
        expect(text(solution)).toContain('(14/9) × (3/4) = 7/6');
        expect(text(solution)).not.toContain('(7/6) × (4/3)');
    });

    it('gives model construction only a blank frame until the completed drawing is revealed in green', () => {
        const question = render('division-model-construction', false);
        const solution = render('division-model-construction', true);
        expect(question).toContain('Blank numerical model frame');
        expect(question).not.toContain('Divisor-sized groups');
        expect(question).not.toContain('Dividend:');
        expect(question).not.toContain('14/9');
        expect(question).not.toContain('y="147"');
        expect(solution).toContain('Numerical common-part model');
        expect(solution).toContain('fill="#86efac"');
        expect(text(solution)).toContain('The exact quotient is 14/9');
    });

    it('keeps story creation free of the stored context and gives one contextually correct solution story', () => {
        const question = render('division-story-creation', false);
        const otherContext = {...data, context: {kind: 'rectangle', lengthUnit: 'meter', areaUnit: 'square meter',
            area: data.dividend, firstSide: data.divisor, secondSide: data.quotient}} as FractionDivisionRelationProblem;
        expect(question).toBe(render('division-story-creation', false, otherContext));
        expect(question).not.toContain('juice');
        expect(question).not.toContain('batch');
        expect(question).not.toContain('One possible story');
        expect(text(render('division-story-creation', true))).toContain('Answer: 14/9 liters per batch');
    });

    it('keeps word-problem context necessary for the requested units without exposing a solved model or quotient', () => {
        const question = render('division-word-problem', false);
        const solution = render('division-word-problem', true);
        expect(text(question)).toContain('7/6 liters of juice make 3/4 batches');
        expect(question).toContain('Use a common-part bar model on the number-line frame to solve the story.');
        expect(question).toContain('Blank numerical model frame');
        expect(question).toContain('<svg');
        expect(question).not.toContain('Dividend:');
        expect(question).not.toContain('Divisor-sized groups');
        expect(question).not.toContain('One divisor-sized group:');
        expect(question).not.toContain('y="83"');
        expect(question).not.toContain('y="147"');
        const frame = question.match(/<svg[\s\S]*?<\/svg>/)![0];
        expect(frame).not.toContain('7/6');
        expect(frame).not.toContain('3/4');
        expect(question).not.toContain('14/9');
        expect(text(question)).toContain('Equation: ____________________');
        expect(text(question)).toContain('Check by multiplication: ____________________');
        expect(question).not.toContain('data-evidence="product-relation"');
        expect(text(solution)).toContain('14/9 liters per batch');
        expect(solution).toContain('Numerical common-part model');
        const noMultiplication = {...data, multiplicationWitness: undefined};
        expect(render('division-word-problem', false, noMultiplication)).not.toContain('Check by multiplication:');
    });

    it('asks for the inverse explanation while treating the quotient as a given premise', () => {
        const question = render('division-inverse-explanation', false);
        const solution = render('division-inverse-explanation', true);
        expect(text(question)).toContain('(7/6) ÷ (3/4) = 14/9');
        expect(text(question)).toContain('(14/9) × (3/4) = 42/36 =');
        expect(answerBlanks(question)).toBe(1);
        expect(question).not.toContain('28/18');
        expect(question).not.toContain('leaving a/b');
        expect(text(solution)).toContain('(a/b) ÷ (c/d) = (a × d)/(b × c)');
        expect(text(solution)).toContain('(14/9) × (3/4) = 42/36 = 7/6');
        expect(text(solution)).not.toContain('(7/6) × (4/3)');
    });

    it('shows the improper fraction needed to reconstruct four from eight half-size groups', () => {
        const four = {numerator: 4, denominator: 1}, half = {numerator: 1, denominator: 2};
        const eight = {numerator: 8, denominator: 1};
        const problem: FractionDivisionRelationProblem = {
            kind: 'fraction-division-relation', operandProfile: 'integer-by-fraction',
            dividend: four, divisor: half, quotient: eight, reciprocal: {numerator: 2, denominator: 1},
            reciprocalProduct: eight, inverse: {quotientFactor: eight, divisorFactor: half, reconstructedDividend: four},
            model: {kind: 'common-unit-groups', ticksPerWhole: 2, dividendTicks: 8, divisorTicks: 1,
                completeGroups: 8, remainderTicks: 0, fractionalGroup: {numerator: 0, denominator: 1}, coverageTicks: 8,
                groups: Array.from({length: 8}, (_, tick) => ({startTick: tick, endTick: tick + 1, filledTicks: 1}))},
            context: {kind: 'measured-groups', material: 'juice', measureUnit: 'liter', groupUnit: 'serving',
                totalMeasure: four, groupCount: eight, measurePerGroup: half},
            multiplicationWitness: {unreducedProduct: {numerator: 8, denominator: 2}, reconstructedDividend: four}
        };
        const question = render('division-inverse-explanation', false, problem);
        expect(text(question)).toContain('8 × (1/2) = 8/2 =');
        expect(text(question)).not.toContain('8/2 = 4');
        expect(answerBlanks(question)).toBe(1);
        expect(question).toContain('Why does this reconstruct the dividend? ____________________');
        expect(text(render('division-inverse-explanation', true, problem))).toContain('8 × (1/2) = 8/2 = 4');
        expect(render('division-inverse-explanation', false, {...problem, multiplicationWitness: undefined})).not.toContain('8/2');
        const sameSpelling = {...exactPositive, multiplicationWitness: {
            unreducedProduct: exactPositive.dividend, reconstructedDividend: exactPositive.dividend}};
        expect(text(render('division-inverse-explanation', false, sameSpelling))).not.toContain('2 × (2/2) = 4/2');
    });

    it('uses the requested reconstruction instead of an optional reciprocal calculation at the former band boundary', () => {
        const sixth: FractionDivisionRelationProblem = {
            kind: 'fraction-division-relation', operandProfile: 'fraction-by-fraction',
            dividend: {numerator: 1, denominator: 6}, divisor: {numerator: 1, denominator: 6},
            quotient: {numerator: 1, denominator: 1}, reciprocal: {numerator: 6, denominator: 1},
            reciprocalProduct: {numerator: 6, denominator: 6},
            inverse: {quotientFactor: {numerator: 1, denominator: 1}, divisorFactor: {numerator: 1, denominator: 6}, reconstructedDividend: {numerator: 1, denominator: 6}},
            model: {kind: 'common-unit-groups', ticksPerWhole: 6, dividendTicks: 1, divisorTicks: 1,
                completeGroups: 1, remainderTicks: 0, fractionalGroup: {numerator: 0, denominator: 1}, coverageTicks: 6,
                groups: [{startTick: 0, endTick: 1, filledTicks: 1}]},
            context: {kind: 'sharing', material: 'juice', measureUnit: 'liter', groupUnit: 'batch',
                totalMeasure: {numerator: 1, denominator: 6}, groupCount: {numerator: 1, denominator: 6}, measurePerGroup: {numerator: 1, denominator: 1}}
        };
        for (const task of ['division-execution', 'division-inverse-explanation'] as const) {
            const solution = text(render(task, true, sixth));
            expect(solution).toContain('1 × (1/6) = 1/6');
            expect(solution).not.toContain('(1/6) × 6');
            expect(solution).not.toContain('6/6');
            expect(solution).toContain('1 complete divisor-sized group');
        }
        expect(text(render('division-inverse-explanation', true, sixth))).toContain('(a/b) ÷ (c/d) = (a × d)/(b × c)');
        expect(sixth.reciprocal).toEqual({numerator: 6, denominator: 1});
    });

    it.each(['division-execution', 'division-interpretation', 'division-story-creation', 'division-model-construction'] as const)(
        'preserves optional mathematical claims in %s without revealing the quotient', task => {
            const question = render(task, false);
            const solution = render(task, true);
            expect(question).toContain('data-evidence="product-relation"');
            expect(text(question)).toContain('(3/4) ×');
            expect(text(question)).toContain('= 7/6');
            expect(answerBlanks(question)).toBe(2);
            expect(question).not.toContain('14/9');
            expect(question).not.toContain('emerald');
            expect(solution).toContain('emerald');
            expect(text(solution)).toContain('(14/9) × (3/4) = 42/36 = 7/6');
        });

    it('draws quotient, missing-factor and reconstruction blanks without a fallback font glyph', () => {
        const noOptionalWitnesses = {...data, equationWitness: undefined, multiplicationWitness: undefined};
        const quotientQuestion = render('division-execution', false, noOptionalWitnesses);
        const factorQuestion = render('division-model-construction', false);
        const inverseQuestion = render('division-inverse-explanation', false);
        expect(answerBlanks(quotientQuestion)).toBe(1);
        expect(answerBlanks(factorQuestion)).toBe(2);
        expect(answerBlanks(inverseQuestion)).toBe(1);
        for (const question of [quotientQuestion, factorQuestion, inverseQuestion]) {
            expect(question).not.toContain('□');
            expect(question).toContain('aria-label="Unresolved value"');
            expect(question).toContain('display:inline-block;width:0.65em;height:0.65em;border:1px solid currentColor');
            expect(question).not.toContain('emerald');
        }
        expect(quotientQuestion).not.toContain('14/9');
        expect(factorQuestion).not.toContain('14/9');
        expect(quotientQuestion).not.toContain('42/36');
        expect(factorQuestion).not.toContain('42/36');
        expect(text(inverseQuestion)).toContain('(7/6) ÷ (3/4) = 14/9');
    });

    it('adds no answer boxes to solved relations or the unsolved word question', () => {
        const tasks: readonly GeneralFractionDivisionTask[] = ['division-execution', 'division-interpretation',
            'division-inverse-explanation', 'division-story-creation', 'division-word-problem', 'division-model-construction'];
        for (const task of tasks) {
            const solution = render(task, true);
            expect(answerBlanks(solution)).toBe(0);
            expect(solution).not.toContain('□');
            expect(solution).toContain('14/9');
            expect(solution).toContain('emerald');
        }
        const wordQuestion = render('division-word-problem', false);
        expect(answerBlanks(wordQuestion)).toBe(0);
        expect(wordQuestion).toContain('Equation: ____________________');
        expect(wordQuestion).not.toContain('14/9');
        expect(wordQuestion).not.toContain('emerald');
    });
});
