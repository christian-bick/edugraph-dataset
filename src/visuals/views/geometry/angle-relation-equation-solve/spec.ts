import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.Formalization, Ability.ProcedureExecution];

export const spec: ViewSpec = {
    viewId: 'angle-relation-equation-solve',
    generalLabels: abilities,
    compatibility: [requireTargetLabels('model-and-solve-angle-equation', [
        Area.AngleCalculation, Area.Equation, Area.EquationSolving, Area.UnknownVariable, Scope.MultiStep, Scope.DegreeScale, ...abilities
    ])]
};

export const AngleRelationEquationSolveViewSchema = {} as const;
export type AngleRelationEquationSolveViewConfig = ConfigFromSchema<typeof AngleRelationEquationSolveViewSchema>;
