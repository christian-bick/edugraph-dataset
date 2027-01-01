import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const line = Area.LineParametrization, plane = Area.NormalVectorEquation;
const pairs = [
    [[line, Scope.TwoDimensional, Area.SetEquality], 'line2-equal'],
    [[line, Scope.TwoDimensional, Area.ParallelismRelation], 'line2-parallel'],
    [[line, Scope.TwoDimensional, Area.IntersectionRelation], 'line2-intersect'],
    [[line, Scope.ThreeDimensional, Area.SetEquality], 'line3-equal'],
    [[line, Scope.ThreeDimensional, Area.ParallelismRelation], 'line3-parallel'],
    [[line, Scope.ThreeDimensional, Area.IntersectionRelation], 'line3-intersect'],
    [[line, Scope.ThreeDimensional, Area.SkewLines], 'line3-skew'],
    [[line, plane, Scope.ThreeDimensional, Area.SetInclusion], 'line-plane-contained'],
    [[line, plane, Scope.ThreeDimensional, Area.ParallelismRelation], 'line-plane-parallel'],
    [[line, plane, Scope.ThreeDimensional, Area.IntersectionRelation], 'line-plane-intersect'],
    [[plane, Scope.ThreeDimensional, Area.SetEquality], 'plane-plane-equal'],
    [[plane, Scope.ThreeDimensional, Area.ParallelismRelation], 'plane-plane-parallel'],
    [[plane, Scope.ThreeDimensional, Area.IntersectionRelation], 'plane-plane-intersect']
] as const;
const labels = [...new Set(pairs.flatMap(([labelSet]) => [...labelSet]))];
export const spec: GeneratorSpec = {generatorId: 'affine-object-pairs', generalLabels: [Area.LinearSystemSolutionSet]};
export const AffineObjectPairsGeneratorSchema = {profile: [labels, selectExactLabelSetMap(pairs), pairs.map(([labels]) => labels)]} as const;
export type AffineObjectPairsGeneratorConfig = ConfigFromSchema<typeof AffineObjectPairsGeneratorSchema>;
