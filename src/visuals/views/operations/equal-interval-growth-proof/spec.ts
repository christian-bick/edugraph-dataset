import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'equal-interval-growth-proof',
    generalLabels: [Scope.DirectProof, Ability.DeductiveReasoning, Ability.TextualArticulation],
    compatibility: [requireTargetLabels('equal-interval-growth-proof', [Scope.DirectProof, Ability.DeductiveReasoning, Ability.TextualArticulation])]
};
export const EqualIntervalGrowthProofViewSchema = {} as const;
export type EqualIntervalGrowthProofViewConfig = ConfigFromSchema<typeof EqualIntervalGrowthProofViewSchema>;
