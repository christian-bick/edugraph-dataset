import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ExactDecimalValue} from '../../../types/problems.ts';
import {isDecimalMethodComparisonProblem} from '../../../visuals/views/operations/decimal-method-selection/validation.ts';
import {DecimalMethodComparisonGenerator} from './generator.ts';

const generator = new DecimalMethodComparisonGenerator();
const value = (decimal: ExactDecimalValue): number => decimal.coefficient / 10 ** decimal.scale;

it.each(['addition', 'subtraction', 'multiplication', 'division'] as const)('builds exact, varied %s method comparisons', operation => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({operation});
        expect(isDecimalMethodComparisonProblem(data)).toBe(true);
        expect(data.operation).toBe(operation);
        if (data.operation === 'division') {
            const {work, methods: [chosen, other]} = data;
            expect(chosen.dividend.coefficient).toBe(work.dividend.coefficient);
            expect(chosen.dividend.scale).toBe(work.dividend.scale - work.divisor.scale);
            expect(other.dividend.numeral).toBe(work.dividend.numeral);
            expect(work.dividend.coefficient).toBe(work.divisor.coefficient * work.quotient.coefficient);
            expect(work.steps.at(-1)?.remainder).toBe(0);
            expect(hasCanonicalRangeWitness([value(work.dividend), value(work.divisor), work.normalization.powerOfTen,
                value(chosen.dividend), chosen.divisor, ...work.steps.flatMap(step => [step.partialDividend, step.product, step.remainder])],
            createCanonicalNumericRange(100))).toBe(true);
        } else if (data.operation === 'multiplication') {
            const {work, methods: [chosen, other]} = data;
            expect(work.product.coefficient).toBe(work.multiplicand.coefficient * work.multiplier.coefficient);
            expect(chosen.decimalPlaces - other.decimalPlaces).toBe(work.multiplicand.scale);
            expect(hasCanonicalRangeWitness([value(work.multiplicand), value(work.multiplier), work.unscaledProduct,
                ...work.partialRows.map(row => row.alignedProduct)], createCanonicalNumericRange(10000))).toBe(true);
        } else {
            const {work, methods: [chosen, other]} = data;
            expect(chosen.topNumeral).toBe(`${other.topNumeral}0`);
            expect(chosen.bottomNumeral).toBe(other.bottomNumeral);
            expect(work.columns.some(column => column.regroupOut > 0)).toBe(true);
            expect(work.result.coefficient).toBe(work.alignment.topCoefficient + (data.operation === 'addition' ? 1 : -1) * work.alignment.bottomCoefficient);
            expect(hasCanonicalRangeWitness([value(work.top), value(work.bottom), value(work.result),
                ...work.columns.map(column => column.workingValue)], createCanonicalNumericRange(20))).toBe(true);
        }
        seen.add(JSON.stringify(data));
        setSeed(seed);
        expect(generator.generate({operation}).data).toEqual(data);
    }
    expect(seen.size).toBeGreaterThan(20);
});

it('rejects a missing or unsupported operation', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({operation: 'power' as never})).toThrow(GeneratorValidationError);
});
