import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {standardMultiplicationDomain} from './domain.ts';
import {setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {extractConfig, findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {StandardAlgorithmMultiplicationGenerator} from './generator.ts';
import {spec, StandardAlgorithmMultiplicationGeneratorSchema} from './spec.ts';

describe('StandardAlgorithmMultiplicationGenerator spec', () => {
    it('owns the invariant algorithm and multi-digit whole-number constraints', () => {
        expect(spec.generalLabels).toEqual([
            Area.MultiplicationStandardAlgorithm,
            Scope.TwoOperands,
            Scope.IntegerNumbers,
            Scope.Base10,
            Scope.NumbersWithoutNegatives,
            Scope.NumbersWithZero
        ]);
        expect(findSchemaFallbackContractIssues(StandardAlgorithmMultiplicationGeneratorSchema)).toEqual([]);
    });

    it.each([1000, 10000, 100000, 1000000, 10000000])(
        'preserves every pair and its conditional weight in the equally likely band through %i', upper => {
            const schema = StandardAlgorithmMultiplicationGeneratorSchema;
            const alternatives = normalizeSchemaChoices(schema, [Area.MultiplicationStandardAlgorithm], 'generator')[0]!.alternatives;
            expect(alternatives).toHaveLength(10);
            const band = standardMultiplicationDomain(createCanonicalNumericRange(upper));
            let mass = 0;
            let total = 0;
            for (const alternative of alternatives) {
                const planned = resolveSchemaChoices(schema, [Area.MultiplicationStandardAlgorithm], {range: alternative.labels});
                expect(extractConfig(schema, [...alternative.labels]).config).toEqual(planned.config);
                const range = planned.config.range!;
                if (range.max !== upper) continue;
                const group = standardMultiplicationDomain(range);
                total += group.count;
                expect(alternative.weight).toBeCloseTo(group.weight / band.weight, 12);
                mass += group.weight / band.weight;
                const [small, large] = range.widths!;
                expect(alternative.labels).toContain(small === 2 ? Scope.TwoDigitSmallestOperand : Scope.ThreeDigitSmallestOperand);
                expect(alternative.labels).toContain([Scope.TwoDigitLargestOperand, Scope.ThreeDigitLargestOperand, Scope.FourDigitLargestOperand][large - 2]);
            }
            expect(total).toBe(band.count);
            expect(mass).toBeCloseTo(1, 12);
        });

    it('limits the KMK ceiling to the three supported width pairs', () => {
        const alternatives = normalizeSchemaChoices(StandardAlgorithmMultiplicationGeneratorSchema,
            [Scope.NumbersSmaller1000000], 'generator')[0]!.alternatives;
        expect(alternatives).toHaveLength(3);
        expect(alternatives.every(entry => entry.labels.includes(Scope.NumbersSmaller1000000))).toBe(true);
    });

    it('resolves the Grade 5 target to its exact mathematical witness', () => {
        setSeed('standard-algorithm-multiplication-spec');
        const stub = generateWithLabels(new StandardAlgorithmMultiplicationGenerator(), [
            Area.MultiplicationStandardAlgorithm,
            Scope.TwoOperands,
            Scope.IntegerNumbers,
            Scope.ArabicNumerals,
            Scope.Base10,
            Scope.NumbersWithoutNegatives,
            Scope.MultipleDigitSmallestOperand
        ]);
        expect(stub).not.toBeNull();
        expect(stub!.labels).toHaveLength(3);
        expect(stub!.labels).not.toContain(Scope.MultipleDigitSmallestOperand);
        expect(stub!.data.product).toBeLessThanOrEqual(10000000);
        expect(stub!.data.partialRows).toHaveLength(String(stub!.data.multiplier).length);
        expect(stub!.data.partialRows.reduce((sum, row) => sum + row.alignedProduct, 0))
            .toBe(stub!.data.product);
        expect(stub!.data.partialRows.some(row => row.shiftPlaces > 0 && row.alignedProduct % 10 === 0)).toBe(true);
    });
});
