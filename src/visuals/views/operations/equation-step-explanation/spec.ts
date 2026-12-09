import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'equation-step-explanation',
    generalLabels: [Ability.ProcedureUnderstanding],
    compatibility: [requireTargetLabels('explain-affine-equation-transitions', [Area.EquationSolving, Area.ConstraintTransformationLogic, Ability.ProcedureUnderstanding])]
};
export const EquationStepExplanationViewSchema = {} as const;
export type EquationStepExplanationViewConfig = ConfigFromSchema<typeof EquationStepExplanationViewSchema>;
