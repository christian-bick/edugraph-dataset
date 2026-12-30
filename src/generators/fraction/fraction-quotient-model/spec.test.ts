import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {quotientNumberProfiles} from './number-profiles.ts';
import {FractionQuotientModelGeneratorSchema as schema, spec} from './spec.ts';

it('declares binary division and leaves all learner abilities to the view', () => {
    expect(spec.generalLabels).toEqual([Area.Division, Scope.TwoOperands, Scope.SingleDigitDividend]);
    for (const ability of Object.values(Ability)) expect(spec.generalLabels).not.toContain(ability);
});

it('resolves every exact mathematical profile and retains its whole-operand digit claim', () => {
    for (const {labels, value} of quotientNumberProfiles) {
        expect(resolveSchemaChoices(schema, [], {numberProfile: labels}).config.numberProfile).toEqual(value);
        if (value.relation === 'whole-sharing-equation') {
            expect(labels).toEqual(expect.arrayContaining([Scope.IntegerNumbers, Scope.SingleDigitLargestOperand, Scope.FractionQuotient]));
        }
    }
});

it('blocks integer-only requests and unwitnessed common-denominator relations', () => {
    for (const targetLabels of [[Scope.IntegerNumbers], [Scope.FractionNumbers, Scope.CommonDenominator],
        [Scope.FractionDivisor, Scope.UnitFractions, Scope.RelatedFractions]]) {
        const result = planCompatibility({identity: {targetId: 'boundary', generatorId: spec.generatorId, viewId: 'proof'},
            targetLabels, generatorLabels: spec.generalLabels, viewLabels: [], generatorRules: spec.compatibility,
            fields: normalizeSchemaChoices(schema, targetLabels, 'generator')});
        expect(result.supported).toBe(false);
    }
});
