import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'algebra-two-step-equation-solve',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('solve-original-two-step-equation', [Area.EquationSolving, Scope.MultiStep])]
};

export const AlgebraTwoStepEquationSolveViewSchema = {} as const;
export type AlgebraTwoStepEquationSolveViewConfig = ConfigFromSchema<typeof AlgebraTwoStepEquationSolveViewSchema>;
