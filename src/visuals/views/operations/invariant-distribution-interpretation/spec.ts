import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const generalLabels = [Area.MatrixNotation, Ability.ResultInterpretation];
export const spec: ViewSpec = {
    viewId: 'invariant-distribution-interpretation',
    generalLabels,
    compatibility: [requireTargetLabels('invariant-distribution-interpretation', [
        Area.StationaryDistribution, Area.MarkovTransitionMatrix, ...generalLabels
    ])]
};
export const InvariantDistributionInterpretationViewSchema = {} as const;
export type InvariantDistributionInterpretationViewConfig = ConfigFromSchema<typeof InvariantDistributionInterpretationViewSchema>;
