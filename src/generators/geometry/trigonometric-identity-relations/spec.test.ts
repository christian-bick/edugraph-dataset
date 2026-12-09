import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {TrigonometricIdentityRelationsGeneratorSchema} from './spec.ts';

it('distinguishes identity evidence from the selected exact trigonometric calculation', () => {
    const resolve = TrigonometricIdentityRelationsGeneratorSchema.profile[1];
    const recovery = [Area.PythagoreanTrigonometricIdentity, Area.Quadrants, Area.Sine, Area.Cosine];
    expect(resolve(recovery)).toBe('recover');
    expect(resolve([...recovery, Area.Tangent])).toBe('recover-with-tangent');
    expect(resolve([Area.TrigonometricAngleAdditionIdentities, Area.Tangent])).toBe('tangent');
});
