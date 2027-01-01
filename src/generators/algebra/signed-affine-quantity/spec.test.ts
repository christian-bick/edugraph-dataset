import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {SignedAffineQuantityGeneratorSchema, spec} from './spec.ts';

it('preserves the affine law and selects the exact requested mathematical witnesses', () => {
    expect(spec.generalLabels).toEqual([Area.NumericFunction, Area.Equation, Area.AffineExpressionDependence]);
    const [, resolve, alternatives] = SignedAffineQuantityGeneratorSchema.relations;
    expect(alternatives).toEqual([
        [Area.AlgebraicModeling, Area.IndependentVariable, Area.DependentVariable],
        [Area.AverageRateOfChange, Area.ConstantTerm],
        [],
        [Area.NumericSubstitution],
        [Area.EquationSolving]
    ]);
    expect(alternatives.map(labels => resolve([...labels]))).toEqual([
        'signed-model', 'signed-parameters', 'signed-equation', 'signed-prediction', 'signed-inversion'
    ]);
    expect(SignedAffineQuantityGeneratorSchema.varyingCoordinates[1]([Scope.TwoVariables])).toBe(true);
    expect(SignedAffineQuantityGeneratorSchema.valueAtZero[1]([Area.FunctionValueAtZero])).toBe(true);
    expect(findSchemaFallbackContractIssues(SignedAffineQuantityGeneratorSchema)).toEqual([]);
});
