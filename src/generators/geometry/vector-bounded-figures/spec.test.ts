import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {VectorBoundedFiguresGeneratorSchema} from './spec.ts';

it('chooses the figure dimension independently from the directed-edge computation', () => {
    expect(VectorBoundedFiguresGeneratorSchema.dimension[1]([Area.Quadrilateral, Scope.TwoDimensional])).toBe(2);
    expect(VectorBoundedFiguresGeneratorSchema.dimension[1]([Area.Prism, Scope.ThreeDimensional])).toBe(3);
    expect(VectorBoundedFiguresGeneratorSchema.profile[1]([Area.LinearCombination])).toBe('recover');
    expect(VectorBoundedFiguresGeneratorSchema.profile[1]([Area.ParallelismRelation, Area.ScalarVectorMultiplication])).toBe('parallel');
    expect(VectorBoundedFiguresGeneratorSchema.profile[1]([Area.PerpendicularityRelation, Area.DotProduct])).toBe('perpendicular');
});
