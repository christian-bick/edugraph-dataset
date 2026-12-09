import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {TriangleTrigonometricRelationsGeneratorSchema} from './spec.ts';

it('resolves the selected law and measurement with the requested triangle geometry', () => {
    const schema = TriangleTrigonometricRelationsGeneratorSchema;
    expect(schema.law[1]([Area.LawOfSines])).toBe('sines');
    expect(schema.law[1]([Area.LawOfCosines])).toBe('cosines');
    expect(schema.triangle[1]([Area.ObtuseTriangle])).toBe('obtuse');
    expect(schema.unknown[1]([Area.AngleCalculation])).toBe('angle');
    expect(schema.unknown[1]([])).toBe('any');
});
