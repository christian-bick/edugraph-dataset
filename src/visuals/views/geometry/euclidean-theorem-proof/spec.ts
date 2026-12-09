import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const proofLabels = [Scope.DirectProof, Ability.DeductiveReasoning, Ability.TextualArticulation];
export const spec: ViewSpec = {viewId: 'euclidean-theorem-proof', generalLabels: proofLabels,
    compatibility: [requireTargetLabels('direct-written-euclidean-proof', proofLabels)]};
export const EuclideanTheoremProofViewSchema = {} as const;
export type EuclideanTheoremProofViewConfig = ConfigFromSchema<typeof EuclideanTheoremProofViewSchema>;
