import {ArithmeticWordProblemsInterpretedRemainderGenerator} from '../arithmetic-word-problems-interpreted-remainder/generator.ts';
import {ArithmeticWordProblemsRoundingGenerator} from '../arithmetic-word-problems-rounding/generator.ts';
import {ArithmeticWordProblemsLetterEquationGenerator} from '../arithmetic-word-problems-letter-equation/generator.ts';
import {Area} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {
    ArithmeticOperation,
    ArithmeticWordProblemTwoStep
} from '../../../types/problems.ts';
import {ArithmeticWordProblemsTwoStepGenerator} from './generator.ts';

import {twoStepDomain, twoStepWidths} from './domain.ts';
import {letterEquationDomain, letterEquationWidths} from '../arithmetic-word-problems-letter-equation/domain.ts';
import {roundingDomain, roundingWidths} from '../arithmetic-word-problems-rounding/domain.ts';
import {operationNames, type TwoStepOperationLabels} from '../helpers.ts';

function widths(operations: TwoStepOperationLabels, family: 'letter' | 'rounding' | 'story') {
    const names = [operationNames[operations[0]], operationNames[operations[1]]] as const;
    const range = createCanonicalNumericRange(family === 'story' ? 100 : 1000000);
    const groups = family === 'letter' ? letterEquationWidths(letterEquationDomain(names, range, 1), names)
        : family === 'story' ? twoStepWidths(twoStepDomain(names, range, 1), names)
        : roundingWidths(roundingDomain(names, range, 1), names);
    return groups.keys().next().value!;
}

const operationSequences = [
    [Area.Addition, Area.Addition],
    [Area.Subtraction, Area.Subtraction],
    [Area.Multiplication, Area.Multiplication],
    [Area.Division, Area.Division],
    [Area.Addition, Area.Subtraction],
    [Area.Multiplication, Area.Addition],
    [Area.Division, Area.Addition],
    [Area.Multiplication, Area.Subtraction],
    [Area.Division, Area.Subtraction],
    [Area.Multiplication, Area.Division]
] as const;

function apply(left: number, right: number, operation: ArithmeticOperation): number {
    if (operation === 'addition') return left + right;
    if (operation === 'subtraction') return left - right;
    if (operation === 'multiplication') return left * right;
    return left / right;
}

function expectValidSteps(problem: ArithmeticWordProblemTwoStep): void {
    const intermediate = apply(problem.num1, problem.num2, problem.operations[0]);
    const answer = apply(intermediate, problem.num3, problem.operations[1]);

    expect(intermediate).toBe(problem.intermediate);
    expect(answer).toBe(problem.answer);
}

describe('ArithmeticWordProblemsTwoStepGenerator', () => {
    const equationGenerator = new ArithmeticWordProblemsLetterEquationGenerator();
    const roundingGenerator = new ArithmeticWordProblemsRoundingGenerator();
    const remainderGenerator = new ArithmeticWordProblemsInterpretedRemainderGenerator();
    const generator = new ArithmeticWordProblemsTwoStepGenerator();

    it('strictly validates its configuration', () => {
        expect(() => generator.generate({} as never)).toThrow();
        expect(() => generator.generate({
            smallestOperandDigits: 1,
            operations: [Area.Addition, Area.Addition]
        } as never)).toThrow();
    });

    it('preserves connected, positive legacy two-step payloads', () => {
        for (const operations of operationSequences) {
            for (let seed = 0; seed < 40; seed++) {
                setSeed(seed);
                const stub = generator.generate({
                    smallestOperandDigits: 1, operandWidths: widths(operations, 'story'),
                    operations,
                    range: createCanonicalNumericRange(100)
                });
                expect(stub).not.toBeNull();
                expect(stub!.data.kind).toBe('two-step');
                if (stub!.data.kind !== 'two-step') throw new Error('Expected legacy payload.');
                expectValidSteps(stub!.data);
                expect([
                    stub!.data.num1,
                    stub!.data.num2,
                    stub!.data.num3,
                    stub!.data.intermediate,
                    stub!.data.answer
                ].every(value => Number.isInteger(value) && value > 0 && value <= 100)).toBe(true);
            }
        }
    });

    it('retains the direct-only three-digit division/product corner without advertising a public profile', () => {
        expect(generator.schema.smallestOperandDigits[0]).toHaveLength(2);
        const data = generator.generate({operations: [Area.Division, Area.Multiplication],
            range: createCanonicalNumericRange(100), smallestOperandDigits: 3, operandWidths: '3/3/3'})!.data;
        expect(data).toMatchObject({num1: 100, num2: 100, num3: 100, intermediate: 1, answer: 100});
        expect(() => generator.generate({operations: [Area.Addition, Area.Addition], range: createCanonicalNumericRange(100)})).toThrow('smallestOperandDigits');
    });

    it('keeps legacy values within the existing view capacity', () => {
        for (const operations of operationSequences) {
            setSeed(9);
            const stub = generator.generate({
                smallestOperandDigits: 1, operandWidths: widths(operations, 'story'),
                operations,
                range: createCanonicalNumericRange(100)
            });
            expect(stub).not.toBeNull();
            if (stub!.data.kind !== 'two-step') throw new Error('Expected legacy payload.');
            expect(Math.max(
                stub!.data.num1,
                stub!.data.num2,
                stub!.data.num3,
                stub!.data.intermediate,
                stub!.data.answer
            )).toBeLessThanOrEqual(100);
        }
    });

    it('creates a canonical nonzero-remainder relation without choosing a context', () => {
        for (let seed = 0; seed < 100; seed++) {
            setSeed(seed);
            const stub = remainderGenerator.generate({
                range: {min: 0, max: 1_000}
            });
            expect(stub).not.toBeNull();
            expect(stub!.data.kind).toBe('interpreted-remainder');
            if (stub!.data.kind !== 'interpreted-remainder') throw new Error('Expected remainder payload.');

            const data = stub!.data;
            expect(data.dividend).toBe(data.divisor * data.quotient + data.remainder);
            expect(data.remainder).toBeGreaterThan(0);
            expect(data.remainder).toBeLessThan(data.divisor);
            expect(Object.keys(data).sort()).toEqual([
                'dividend',
                'divisor',
                'kind',
                'quotient',
                'remainder'
            ]);
        }
    });

    it('creates consistent letter equations for all ten authored operation groups', () => {
        for (const operations of operationSequences) {
            for (let seed = 0; seed < 20; seed++) {
                setSeed(seed);
                const stub = equationGenerator.generate({
                    smallestOperandDigits: 1, operandWidths: widths(operations, 'letter'),
                    operations,
                    range: createCanonicalNumericRange(1000000)
                });
                expect(stub).not.toBeNull();
                expect(stub!.data.kind).toBe('letter-equation');
                if (stub!.data.kind !== 'letter-equation') throw new Error('Expected equation payload.');

                const data = stub!.data;
                expect(data.intermediate).toBe(apply(data.operands[0], data.operands[1], data.operations[0]));
                expect(data.answer).toBe(apply(data.intermediate, data.operands[2], data.operations[1]));
                expect(data.answer).toBeLessThan(1_000_000);
            }
        }
    });

    it('supports a direct addition-then-division sequence through the abstract operation contract', () => {
        setSeed(12);
        const stub = equationGenerator.generate({
            smallestOperandDigits: 1, operandWidths: widths([Area.Addition, Area.Division], 'letter'),
            operations: [Area.Addition, Area.Division],
            range: createCanonicalNumericRange(1000000)
        });
        expect(stub).not.toBeNull();
        expect(stub!.data.kind).toBe('letter-equation');
        if (stub!.data.kind !== 'letter-equation') throw new Error('Expected equation payload.');
        expect(stub!.data.operations).toEqual(['addition', 'division']);
        expect(stub!.data.answer).toBe(
            (stub!.data.operands[0] + stub!.data.operands[1]) / stub!.data.operands[2]
        );
    });

    it('provides canonical result-rounding relations', () => {
        const roundingPlaces = new Set<number>();

        for (const operations of [
            [Area.Addition, Area.Addition],
            [Area.Subtraction, Area.Subtraction],
            [Area.Multiplication, Area.Multiplication],
            [Area.Division, Area.Division]
        ] as const) {
            for (let seed = 0; seed < 30; seed++) {
                setSeed(seed);
                const stub = roundingGenerator.generate({
                    smallestOperandDigits: 1, operandWidths: widths(operations, 'rounding'),
                    operations,
                    range: createCanonicalNumericRange(1000000)
                });
                expect(stub).not.toBeNull();
                expect(stub!.data.kind).toBe('rounding');
                if (stub!.data.kind !== 'rounding') throw new Error('Expected rounding payload.');

                const data = stub!.data;
                roundingPlaces.add(data.roundingPlace);
                expect(data.intermediate).toBe(apply(data.operands[0], data.operands[1], data.operations[0]));
                expect(data.answer).toBe(apply(data.intermediate, data.operands[2], data.operations[1]));
                const expectedPlace = 10 ** Math.max(
                    1,
                    Math.floor(Math.log10(Math.max(1, data.answer)))
                );
                expect(data.roundingPlace).toBe(expectedPlace);
                expect(data.roundedAnswer).toBe(
                    Math.round(data.answer / data.roundingPlace) * data.roundingPlace
                );
            }
        }

        expect([...roundingPlaces].some(place => place > 10)).toBe(true);
    });

    it('is deterministic for every Grade 4 task', () => {
        const generators = {'interpreted-remainder': remainderGenerator, 'letter-equation': equationGenerator, rounding: roundingGenerator};
        for (const task of ['interpreted-remainder', 'letter-equation', 'rounding'] as const) {
            const operations = task === 'interpreted-remainder'
                ? [Area.Division, Area.Division] as const
                : [Area.Multiplication, Area.Addition] as const;
            setSeed(`grade4-${task}`);
            const first = generators[task].generate({smallestOperandDigits: 1, operations,
                operandWidths: widths(operations, task === 'letter-equation' ? 'letter' : 'rounding'), range: createCanonicalNumericRange(1000000)});
            setSeed(`grade4-${task}`);
            const second = generators[task].generate({smallestOperandDigits: 1, operations,
                operandWidths: widths(operations, task === 'letter-equation' ? 'letter' : 'rounding'), range: createCanonicalNumericRange(1000000)});
            expect(second).toEqual(first);
        }
    });

    it('returns null for unsupported operations, incompatible tasks, and infeasible ranges', () => {
        expect(generator.generate({
            smallestOperandDigits: 1, operandWidths: '2//',
            operations: 'unsupported',
            range: createCanonicalNumericRange(100)
        })).toBeNull();
        expect(remainderGenerator.generate({
            range: {min: 5, max: 5}
        })).toBeNull();
        expect(() => equationGenerator.generate({
            smallestOperandDigits: 1,
            operations: [Area.Addition, Area.Addition],
            range: {min: 50, max: 51}
        } as never)).toThrow();
        for (const operations of operationSequences) {
            expect(() => generator.generate({
                smallestOperandDigits: 1,
                operations,
                range: {min: 5, max: 5}
            } as never)).toThrow();
        }
    });
});
