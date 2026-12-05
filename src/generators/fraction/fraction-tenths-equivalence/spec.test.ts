import {describe, expect, it} from 'vitest';
import {Ability, Area, Scope} from 'edugraph-ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {FractionTenthsEquivalenceGenerator} from './generator.ts';
import {tenthsProfiles} from './profiles.ts';
import {FractionTenthsEquivalenceGeneratorSchema as schema, spec} from './spec.ts';

describe('tenths-to-hundredths written number profiles', () => {
    it('preserves both former magnitude probabilities and the full native numerator set', () => {
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        expect(tenthsProfiles.map(({first, count, mass}) => [first, count, mass])).toEqual([[1, 1, 1 / 9], [2, 8, 8 / 9], [10, 1, 1]]);
        for (const {first, count, labels} of tenthsProfiles) for (let n = first; n < first + count; n++) {
            // The learner scales by 10. Only n/10 and (10n)/100 are assessed as fractions.
            expect(new Set(labels)).toEqual(new Set([Scope.TenthFractions, Scope.IntegerNumbers,
                ...(n < 10 ? [Scope.NonUnitFractions] : [Scope.ImproperFractions]), ...(n === 1 ? [Scope.UnitFractions] : [])]));
        }
        for (const request of [[], [Scope.ProperFractions], [Scope.ImproperFractions], [Scope.UnitFractions]]) {
            const result = generateWithLabels(new FractionTenthsEquivalenceGenerator(), request, spec)!;
            expect(result.data.task).toBe('tenths-to-hundredths');
            if (request.includes(Scope.UnitFractions)) expect(result.data.tenths.numerator).toBe(1);
            if (request.includes(Scope.ImproperFractions)) expect(result.data.tenths.numerator).toBe(10);
        }
    });
    it('admits explicit fraction denominations and rejects unrelated operand or whole-representation requests', () => {
        const generator = {...spec, schema, spec};
        const view = {viewId: 'math-proof', generalLabels: [Ability.Formalization], schema: {},
            spec: {viewId: 'math-proof', generalLabels: [Ability.Formalization]}};
        const supported = (labels: string[]) => planModelCompatibility({id: 'tenths-proof', labels}, generator, view).supported;
        expect(supported([Scope.TenthFractions])).toBe(true);
        expect(supported([Scope.ImproperFractions, Scope.IntegerNumbers, Area.Multiplication])).toBe(true);
        for (const labels of [[Scope.CommonDenominator], [Scope.RelatedFractions], [Scope.ProperFractions, Scope.ImproperFractions],
            [Area.FractionEquivalence, Scope.ImproperFractions, Scope.IntegerNumbers]]) expect(supported(labels)).toBe(false);
        const proper = normalizeSchemaChoices(schema, [Scope.ProperFractions], 'generator')[0]!.alternatives;
        expect(proper.filter(choice => choice.priority! > 0).map(choice => choice.weight!).sort()).toEqual([1 / 9, 8 / 9]);
    });
});
