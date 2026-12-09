import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'triangle-criterion-proof',
    generalLabels: [
        Scope.DirectProof,
        Ability.ProcedureIdentification,
        Ability.DeductiveReasoning,
        Ability.TextualArticulation
    ],
    compatibility: [
        requireTargetLabels('triangle-criterion-proof', [
            Scope.DirectProof,
            Ability.ProcedureIdentification,
            Ability.DeductiveReasoning,
            Ability.TextualArticulation
        ])
    ]
};
export const TriangleCriterionProofViewSchema = {} as const;
export type TriangleCriterionProofViewConfig = ConfigFromSchema<typeof TriangleCriterionProofViewSchema>;
