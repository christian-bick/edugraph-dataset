import {Ability, Area} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'quadratic-method-solve',
    generalLabels: [Ability.ProcedureApplicability],
    compatibility: [requireTargetLabels('quadratic-method-solve', [Area.EquationSolving, Ability.ProcedureApplicability])]
};
const support = [[Ability.LogicalInference, 'inference'], [Ability.ProcedureExecution, 'calculation']] as const;
export const QuadraticMethodSolveViewSchema = {
    work: [support.map(([label]) => label), selectExactLabelMap(support), support.map(([label]) => [label])]
} as const;
export type QuadraticMethodSolveViewConfig = ConfigFromSchema<typeof QuadraticMethodSolveViewSchema>;
