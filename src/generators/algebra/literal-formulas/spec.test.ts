import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import generator from './generator.ts';
import {LiteralFormulasGeneratorSchema, spec} from './spec.ts';

it('treats the requested formula subject as the single unknown', () => {
    expect(spec.generalLabels).toEqual([
        Area.Equation, Area.EquationSolving, Area.Parameter, Area.ConstraintTransformationLogic, Scope.SingleVariable
    ]);
    expect(generator.schema).toBe(LiteralFormulasGeneratorSchema);
});
