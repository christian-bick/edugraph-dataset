import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const proof = [Scope.DirectProof, Ability.DeductiveReasoning, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'coordinate-figure-proof',
    generalLabels: proof,
    compatibility: [requireTargetLabels('written-direct-coordinate-proof', proof)]
};
export const CoordinateFigureProofViewSchema = {} as const;
export type CoordinateFigureProofViewConfig = ConfigFromSchema<typeof CoordinateFigureProofViewSchema>;
