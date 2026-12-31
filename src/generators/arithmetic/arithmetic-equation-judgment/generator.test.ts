import {afterEach, describe, expect, it, vi} from 'vitest';
import {Scope} from 'edugraph-ts';
import * as rng from '../../../lib/random.ts';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {extractConfig} from '../../../lib/utils.ts';
import type {EquationJudgmentProblem} from '../../../types/problems.ts';
import {ArithmeticEquationJudgmentGenerator} from './generator.ts';
import {ArithmeticEquationJudgmentGeneratorSchema as schema, spec} from './spec.ts';
import {judgmentDomain, judgmentQuantities} from './domain.ts';
import {isCanonicalJudgment} from '../../../types/problem-guards/equation-judgment.ts';

afterEach(() => vi.restoreAllMocks());

const key = (data: EquationJudgmentProblem): string =>
    [data.operation, data.num1, data.num2, data.answer, data.claimedAnswer].join(':');

describe('ArithmeticEquationJudgmentGenerator', () => {
    const generator = new ArithmeticEquationJudgmentGenerator();

    it('draws all 840 neighboring or exact claims once across the declared range and operand-width profiles', () => {
        const random = vi.spyOn(rng, 'random');
        const seen = new Set<string>();
        const counts: Record<string, number> = {};
        expect(spec.generalLabels).toContain(Scope.TwoOperands);
        for (const labels of schema.profile[2]) {
            const config = extractConfig(schema, [...labels]).config;
            const profile = config.profile!;
            const candidates = judgmentDomain(profile);
            expect(candidates.length).toBeGreaterThan(0);
            for (const [index, expected] of candidates.entries()) {
                random.mockClear().mockReturnValue((index + 0.5) / candidates.length);
                const {data} = generator.generate(config);
                expect(data).toEqual(expected);
                expect(random).toHaveBeenCalledTimes(1);
                expect(isCanonicalJudgment(data)).toBe(true);
                expect(data.operation).toBe(profile.relation.startsWith('addition') ? 'addition' : 'subtraction');
                expect(data.num2).toBeGreaterThan(0);
                expect(data.answer).toBe(data.operation === 'addition' ? data.num1 + data.num2 : data.num1 - data.num2);
                expect([data.num1, data.num2, data.answer].every(value => Number.isInteger(value) && value >= 0 && value <= 20)).toBe(true);
                expect([data.answer, data.answer === 0 ? 1 : data.answer - 1]).toContain(data.claimedAnswer);
                expect(hasCanonicalRangeWitness(judgmentQuantities(data), profile.range)).toBe(true);
                expect(judgmentQuantities(data).includes(0)).toBe(profile.relation.endsWith('-zero'));
                const operandDigits = String(Math.max(data.num1, data.num2)).length;
                expect(operandDigits).toBe(profile.largestOperandDigits);
                const smallest = String(Math.min(data.num1, data.num2)).length;
                expect(smallest).toBe(profile.smallestOperandDigits);
                expect(labels).toContain(smallest === 1 ? Scope.SingleDigitSmallestOperand : Scope.TwoDigitSmallestOperand);
                expect(labels).toContain(operandDigits === 1 ? Scope.SingleDigitLargestOperand : Scope.TwoDigitLargestOperand);
                expect(data).not.toHaveProperty('isTrue');
                expect(seen.has(key(data))).toBe(false);
                seen.add(key(data));
                counts[profile.relation] = (counts[profile.relation] ?? 0) + 1;
            }
        }
        expect(seen.size).toBe(840);
        expect(counts).toEqual({'addition-positive': 380, 'addition-zero': 40,
            'subtraction-positive': 361, 'subtraction-zero': 59});
    });

    it('uses both the proposed and the correct answer as range and zero witnesses', () => {
        const zero = judgmentDomain({relation: 'subtraction-zero', range: createCanonicalNumericRange(20), largestOperandDigits: 2});
        expect(zero).toContainEqual({num1: 20, num2: 19, operation: 'subtraction', answer: 1, claimedAnswer: 0});
        const positive = judgmentDomain({relation: 'subtraction-positive', range: createCanonicalNumericRange(20, 10), largestOperandDigits: 2});
        expect(positive).toContainEqual({num1: 20, num2: 10, operation: 'subtraction', answer: 10, claimedAnswer: 10});
        expect(positive).not.toContainEqual({num1: 20, num2: 10, operation: 'subtraction', answer: 10, claimedAnswer: 9});
    });

    it('counts the two arithmetic operands rather than the width of the proposed or correct result', () => {
        const oneDigit = judgmentDomain({relation: 'addition-positive', range: createCanonicalNumericRange(10), largestOperandDigits: 1});
        expect(oneDigit).toContainEqual({num1: 9, num2: 1, operation: 'addition', answer: 10, claimedAnswer: 10});
        expect(oneDigit).toContainEqual({num1: 9, num2: 1, operation: 'addition', answer: 10, claimedAnswer: 9});
        const twoDigit = judgmentDomain({relation: 'subtraction-positive', range: createCanonicalNumericRange(10), largestOperandDigits: 2});
        expect(twoDigit).toContainEqual({num1: 10, num2: 9, operation: 'subtraction', answer: 1, claimedAnswer: 1});
    });

    it('rejects malformed and infeasible profiles before consuming randomness', () => {
        const random = vi.spyOn(rng, 'random');
        for (const config of [undefined, {}, {profile: {}},
            {profile: {relation: 'addition-positive', range: createCanonicalNumericRange(20)}},
            {profile: {relation: 'addition-positive', range: createCanonicalNumericRange(20), largestOperandDigits: 3}},
            {profile: {relation: 'multiplication-positive', range: createCanonicalNumericRange(20), largestOperandDigits: 2}},
            {profile: {relation: 'addition-positive', range: createCanonicalNumericRange(100), largestOperandDigits: 2}},
            {profile: {relation: 'addition-positive', range: {min: 10, max: 5}, largestOperandDigits: 2}},
            {profile: {relation: 'addition-positive', range: {min: 0, max: 20}, largestOperandDigits: 2}},
            {profile: {relation: 'addition-zero', range: createCanonicalNumericRange(20, 10), largestOperandDigits: 2}},
            {profile: {relation: 'addition-positive', range: createCanonicalNumericRange(5), largestOperandDigits: 2}}]) {
            expect(() => generator.generate(config as never)).toThrow();
        }
        expect(random).not.toHaveBeenCalled();
    });

    it('does not allow mutation of one generated object to alter the finite pool', () => {
        vi.spyOn(rng, 'random').mockReturnValue(0);
        const config = extractConfig(schema, [...schema.profile[2][0]!]).config;
        const first = generator.generate(config);
        const expected = {...first.data};
        first.data.num1 = 999;
        expect(generator.generate(config).data).toEqual(expected);
    });
});
