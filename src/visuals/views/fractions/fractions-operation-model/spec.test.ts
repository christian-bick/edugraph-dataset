import {getTargetPolicyLabels, planCompatibility} from '../../../../lib/compatibility.ts';
import {Ability, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {spec} from './spec.ts';

describe('fractions-operation-model view spec', () => {
    it('owns its invariant procedure-execution model', () => {
        expect(spec.generalLabels).toEqual([
        Scope.VisualNumbers,
        Ability.ProcedureExecution,
        Scope.ArabicNumerals,
        Scope.Base10
    ]);
        expect(getTargetPolicyLabels(spec.compatibility, 'reject')).toEqual([]);
    });

    it.each([
        {target: [], supported: false},
        {target: [Scope.IntegerNumbers], supported: false},
        {target: [Scope.FractionNumbers], supported: true},
        {target: [Scope.ProperFractions], supported: true},
        {target: [Scope.UnitFractions], supported: true},
        {target: [Scope.MixedNumbers], supported: true},
        {target: [Scope.IntegerNumbers, Scope.ProperFractions], supported: true}
    ])('requires an original fraction or mixed-number request: $target', ({target, supported}) => {
        const result = planCompatibility({
            identity: {targetId: 'target', generatorId: 'generator', viewId: spec.viewId},
            targetLabels: target,
            generatorLabels: [Scope.IntegerNumbers, Scope.FractionNumbers, Scope.ProperFractions,
                Scope.UnitFractions, Scope.MixedNumbers],
            viewLabels: spec.generalLabels,
            fields: [],
            viewRules: spec.compatibility
        });
        expect(result.supported).toBe(supported);
    });
});
