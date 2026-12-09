import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import generator from './generator.ts';
import {ContextualConstraintModelsGeneratorSchema} from './spec.ts';

it('keeps the plain constraint profiles distinct from the explicit two- and three-variable claims', () => {
    const resolve = ContextualConstraintModelsGeneratorSchema.constraint[1];
    expect(resolve([Area.Equation])).toBe('equation');
    expect(resolve([Area.Equation, Area.Inequality, Area.ConstraintSystem])).toBe('mixed');
    expect(resolve([Area.Equation, Area.AffineExpressionDependence, Area.VaryingVariable, Scope.TwoVariables]))
        .toBe('implicit-two');
    expect(resolve([Area.Equation, Area.AffineExpressionDependence, Area.VaryingVariable, Scope.ThreeVariables]))
        .toBe('implicit-three');
    expect(generator.schema).toBe(ContextualConstraintModelsGeneratorSchema);
});
