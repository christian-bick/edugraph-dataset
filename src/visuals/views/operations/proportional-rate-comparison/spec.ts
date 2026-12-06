import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {pairedRepresentations} from '../paired-function-representations.ts';

const capabilities = [Ability.Interpretation];
export const spec: ViewSpec = {
    viewId: 'proportional-rate-comparison',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('proportional-rate-comparison-task', [Area.DirectProportionalDependence, ...capabilities])]
};
export const ProportionalRateComparisonViewSchema = {representations: pairedRepresentations} as const;
export type ProportionalRateComparisonViewConfig = ConfigFromSchema<typeof ProportionalRateComparisonViewSchema>;
