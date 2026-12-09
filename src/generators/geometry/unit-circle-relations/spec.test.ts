import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {UnitCircleRelationsGeneratorSchema} from './spec.ts';

it('resolves radians and the precise function property', () => {
    const resolve = UnitCircleRelationsGeneratorSchema.profile[1];
    expect(resolve([Area.Angle, Area.Arc])).toEqual({function: 'sine', relation: 'radian'});
    expect(resolve([Area.Sine, Area.TrigonometricIdentities, Area.Rotation])).toEqual({function: 'sine', relation: 'rotation'});
    expect(resolve([Area.Cosine, Area.EvenFunctionSymmetry])).toEqual({function: 'cosine', relation: 'parity'});
    expect(resolve([Area.Tangent, Area.FunctionPeriodicity])).toEqual({function: 'tangent', relation: 'period'});
});
