import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import generator from './generator.ts';
import {EquationSystemTransformationsGeneratorSchema, spec} from './spec.ts';

it('declares equation replacement and the two unknowns in its single payload', () => {
    expect(spec.generalLabels).toEqual([
        Area.SystemOfEquations, Area.SolutionSet, Area.ConstraintTransformationLogic,
        Area.SystemRewriting, Scope.TwoVariables
    ]);
    expect(generator.schema).toBe(EquationSystemTransformationsGeneratorSchema);
});
