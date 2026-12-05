import {Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {DecimalPlaceValueExpandedGenerator} from './generator.ts';
import {DecimalPlaceValueExpandedGeneratorSchema as schema, spec} from './spec.ts';
import {expandedNumberProfiles, expandedRangePairs} from './range-profile.ts';

describe('decimal-place-value-expanded truthful zero ownership', () => {
    it('keeps zero absence invariant and exposes each feasible range and expanded-term profile', () => {
        expect(spec.generalLabels).toContain(Scope.NumbersWithoutZero);
        expect(spec.generalLabels).not.toContain(Scope.NumbersWithZero);
        expect(Object.keys(schema)).toEqual(['numberProfile']);
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        const [field] = normalizeSchemaChoices(schema, [], 'generator');
        expect(field!.alternatives.map(choice => [...choice.labels].sort().join('|')).sort())
            .toEqual(expandedNumberProfiles.map(({labels}) => [...labels].sort().join('|')).sort());
    });

    it.each(expandedRangePairs)('resolves %s before creating positive assessed quantities', (bound, upper) => {
        const generator = new DecimalPlaceValueExpandedGenerator();
        const stub = generateWithLabels(generator, [bound])!;
        const data = stub.data;
        const labels = [bound, Scope.UnitFractions, Scope.IntegerNumbers];
        if (data.sumTerms.some(term => term.unitDenominator === 10)) labels.push(Scope.TenthFractions);
        expect([...stub.labels].sort()).toEqual(labels.sort());
        const quantities = [data.valueInThousandths / 1000, ...data.sumTerms.flatMap(term => [term.digit, term.unitNumerator / term.unitDenominator, term.contributionInThousandths / 1000])];
        expect(quantities.every(value => value > 0)).toBe(true);
        expect(hasCanonicalRangeWitness(quantities, createCanonicalNumericRange(upper))).toBe(true);
    });
});
