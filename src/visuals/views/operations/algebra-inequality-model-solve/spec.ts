import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'algebra-inequality-model-solve',
    generalLabels: [Scope.ArabicNumerals, Ability.TextualReception, Ability.Formalization, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('model-and-solve-two-step-inequality', [Area.AlgebraicModeling, Area.InequalitySolving, Scope.MultiStep])]
};

export const AlgebraInequalityModelSolveViewSchema = {} as const;
export type AlgebraInequalityModelSolveViewConfig = ConfigFromSchema<typeof AlgebraInequalityModelSolveViewSchema>;
