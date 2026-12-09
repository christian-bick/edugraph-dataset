import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'system-replacement-proof',
    generalLabels: [Scope.DirectProof, Ability.DeductiveReasoning],
    compatibility: [requireTargetLabels('prove-equation-replacement-preserves-solution-set', [
        Area.SystemRewriting, Area.ConstraintTransformationLogic, Scope.DirectProof, Ability.DeductiveReasoning
    ])]
};

export const SystemReplacementProofViewSchema = {} as const;
export type SystemReplacementProofViewConfig = ConfigFromSchema<typeof SystemReplacementProofViewSchema>;
