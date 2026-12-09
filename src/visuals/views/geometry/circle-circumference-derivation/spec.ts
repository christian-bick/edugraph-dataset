import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'circle-circumference-derivation',
    generalLabels: [Ability.ProcedureDerivation],
    compatibility: [requireTargetLabels('circle-circumference-derivation', [
        Area.Circle, Area.Pi, Area.CircumferenceCalculation, Area.SimilarityRelation, Ability.ProcedureDerivation
    ])]
};
export const CircleCircumferenceDerivationViewSchema = {} as const;
export type CircleCircumferenceDerivationViewConfig = ConfigFromSchema<typeof CircleCircumferenceDerivationViewSchema>;
