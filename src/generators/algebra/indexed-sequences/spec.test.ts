import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {IndexedSequencesGeneratorSchema} from './spec.ts';

it('uses the requested sequence family and allows finite sums and general indexed domains', () => {
    const resolve = IndexedSequencesGeneratorSchema.profile[1];
    expect(resolve([Area.ArithmeticSequence, Area.AlgebraicExpression, Area.AffineExpressionDependence])).toBe('affine');
    expect(resolve([Area.GeometricSequence, Area.RecursiveSequence])).toBe('geometric-recursive');
    expect(resolve([Area.GeometricSequence])).toBe('geometric-changing');
    expect(resolve([Area.GeometricSequence, Area.AlgebraicExpression])).toBe('geometric');
    expect(resolve([Area.GeometricSequence, Area.AlgebraicModeling])).toBe('geometric');
    expect(resolve([Area.NumericFunction, Area.FunctionDomain, Area.Sequence])).toBe('either');
    expect(resolve([Area.FiniteGeometricSum])).toBe('sum');
});
