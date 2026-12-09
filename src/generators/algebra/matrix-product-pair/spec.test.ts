import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {MatrixProductPairGeneratorSchema} from './spec.ts';

it('keeps the matrix, column and map qualifications separate', () => {
    const resolve = MatrixProductPairGeneratorSchema.shape[1];
    expect(resolve([Area.RowColumnProduct, Area.MatrixConformability])).toBe('matrix');
    expect(resolve([Area.RowColumnProduct, Area.MatrixConformability, Area.VectorComponents])).toBe('column');
    expect(resolve([Area.MatrixRepresentationOfLinearMap, Area.FunctionCorrespondence, Area.VectorComponents])).toBe('image');
});
