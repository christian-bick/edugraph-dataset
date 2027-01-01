import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {PracticalFunctionAssignmentsGeneratorSchema} from './spec.ts';

it('declares three distinct relationship choices', () => {
    expect(PracticalFunctionAssignmentsGeneratorSchema.model[2]).toEqual([
        [Area.AffineExpressionDependence], [Area.DirectProportionalDependence], [Area.InverseProportionalDependence]
    ]);
});
