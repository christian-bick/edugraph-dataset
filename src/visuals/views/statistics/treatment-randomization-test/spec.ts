import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'treatment-randomization-test',
    generalLabels: [Scope.SimulationEvidence, Ability.HypothesisValidation],
    compatibility: [
        requireTargetLabels('treatment-randomization-test', [Scope.SimulationEvidence, Ability.HypothesisValidation])
    ]
};
export const TreatmentRandomizationTestViewSchema = {} as const;
export type TreatmentRandomizationTestViewConfig = ConfigFromSchema<typeof TreatmentRandomizationTestViewSchema>;
