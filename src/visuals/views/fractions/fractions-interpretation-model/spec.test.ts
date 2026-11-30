import {getTargetPolicyLabels} from '../../../../lib/compatibility.ts';
import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {spec} from './spec.ts';

describe('fractions-interpretation-model view spec', () => {
    it('owns its invariant fraction interpretation', () => {
        expect(spec.generalLabels).toEqual([
        Area.Equation,
        Scope.VisualNumbers,
        Ability.Interpretation,
        Scope.ArabicNumerals,
        Scope.Base10
    ]);
        expect(getTargetPolicyLabels(spec.compatibility, 'reject')).toEqual([]);
    });
});
