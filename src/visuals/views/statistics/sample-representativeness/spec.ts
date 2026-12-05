import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'sample-representativeness',
    generalLabels: [Ability.ProcedureApplicability],
    compatibility: [requireTargetLabels('compare-sampling-frame-coverage', [
        Area.SamplingDesign, Area.SamplingBias, Area.StatisticalPopulation, Ability.ProcedureApplicability
    ])]
};
export const SampleRepresentativenessViewSchema = {} as const;
export type SampleRepresentativenessViewConfig = ConfigFromSchema<typeof SampleRepresentativenessViewSchema>;
