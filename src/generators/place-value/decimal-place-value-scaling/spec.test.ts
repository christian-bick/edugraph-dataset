import {Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {DecimalPlaceValueScalingGenerator} from './generator.ts';
import {DecimalPlaceValueScalingGeneratorSchema as schema, spec} from './spec.ts';
import {scalingProfiles} from './range-profile.ts';

describe('decimal-place-value-scaling truthful zero ownership', () => {
    it('keeps zero absence invariant and only mathematical ranges parameterized', () => {
        expect(spec.generalLabels).toContain(Scope.NumbersWithoutZero);
        expect(spec.generalLabels).not.toContain(Scope.NumbersWithZero);
        expect(spec.generalLabels).toEqual(expect.arrayContaining([
            Scope.ThousandthDecimals, Scope.IntegerNumbers, Scope.UnitFractions, Scope.TenthFractions
        ]));
        expect(spec.generalLabels).not.toContain(Scope.CommonDenominator);
        expect(spec.generalLabels).not.toContain(Scope.RelatedFractions);
        expect(Object.keys(schema)).toEqual(['range']);
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        const [field] = normalizeSchemaChoices(schema, [], 'generator');
        expect(field!.alternatives.map(choice => choice.labels.join('|')).sort())
            .toEqual(scalingProfiles.map(({labels}) => [...labels].sort().join('|')).sort());
    });

    it.each(scalingProfiles)('resolves $labels before creating positive assessed quantities', ({labels, range}) => {
        const generator = new DecimalPlaceValueScalingGenerator();
        const stub = generateWithLabels(generator, labels)!;
        expect(new Set(stub.labels)).toEqual(new Set(labels));
        const data = stub.data;
        expect(data.scale).toEqual({factor: 10, reciprocalNumerator: 1, reciprocalDenominator: 10});
        const quantities = [data.numberInThousandths / 1000, data.higherPlace.digitValueInThousandths / 1000, data.lowerPlace.digitValueInThousandths / 1000, data.scale.factor, data.scale.reciprocalNumerator / data.scale.reciprocalDenominator];
        expect(quantities.every(value => value > 0)).toBe(true);
        const dividend = data.higherPlace.digitValueInThousandths / 1000;
        expect(Number.isInteger(dividend) ? String(dividend).length : 'decimal').toBe(range.dividendDigits);
        expect(hasCanonicalRangeWitness(quantities, range)).toBe(true);
    });
});
