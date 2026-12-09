import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {PlaneMatrixMapGeneratorSchema} from './spec.ts';

it('distinguishes the point map from the determinant-area relation', () => {
    const resolve = PlaneMatrixMapGeneratorSchema.profile[1];
    expect(resolve([Area.MatrixRepresentationOfLinearMap, Area.FunctionCorrespondence])).toBe('map');
    expect(resolve([Area.DeterminantScaling, Area.MatrixDeterminant])).toBe('area');
});
