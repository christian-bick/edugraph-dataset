import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'equation-method-justification',
    generalLabels: [Ability.DeductiveReasoning, Ability.TextualArticulation, Scope.DirectProof],
    compatibility: [requireTargetLabels('justify-affine-solution-method', [Area.EquationSolving, Area.ConstraintTransformationLogic, Scope.DirectProof])]
};
export const EquationMethodJustificationViewSchema = {} as const;
export type EquationMethodJustificationViewConfig = ConfigFromSchema<typeof EquationMethodJustificationViewSchema>;
