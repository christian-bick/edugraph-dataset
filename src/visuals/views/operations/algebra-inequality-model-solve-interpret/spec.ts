import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.TextualReception, Ability.Formalization, Ability.ProcedureExecution, Ability.ResultInterpretation];
export const spec: ViewSpec = {
    viewId: 'algebra-inequality-model-solve-interpret',
    generalLabels: abilities,
    compatibility: [requireTargetLabels('algebra-inequality-model-solve-interpret', [
        Area.AlgebraicModeling, Area.InequalitySolving, ...abilities
    ])]
};
export const AlgebraInequalityModelSolveInterpretViewSchema = {} as const;
export type AlgebraInequalityModelSolveInterpretViewConfig = ConfigFromSchema<typeof AlgebraInequalityModelSolveInterpretViewSchema>;
