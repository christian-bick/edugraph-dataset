import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {rectangleNumberProfiles} from '../rectangle-area-profiles.ts';
import {FractionRectangleLatticeProductGeneratorSchema, spec} from './spec.ts';

describe('fraction-rectangle-lattice-product declared profile resolution', () => {
    it('keeps mathematical invariants separate from the learner action', () => {
        expect(spec.generalLabels).toEqual([Area.AreaCalculation, Area.Multiplication, Area.Rectangle, Scope.TwoOperands]);
        for (const ability of Object.values(Ability)) expect(spec.generalLabels).not.toContain(ability);
    });
    it('resolves every exact complete number bundle before generation', () => {
        for (const profile of rectangleNumberProfiles['lattice-product']) {
            const resolved = extractConfig(FractionRectangleLatticeProductGeneratorSchema, profile.labels);
            expect(resolved.config.numberProfile).toEqual(profile.value);
            expect([...resolved.resolvedLabels].sort()).toEqual([...profile.labels].sort());
        }
    });
});
