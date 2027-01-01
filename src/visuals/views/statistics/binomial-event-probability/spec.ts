import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {selectBinomialCountFocus} from '../binomial-count-view-profiles.ts';

const claims = [Ability.ProcedureExecution, Ability.ResultInterpretation];
export const spec: ViewSpec = {
    viewId: 'binomial-event-probability',
    generalLabels: claims,
    compatibility: [requireTargetLabels('binomial-event-probability', [Area.BinomialDistribution, ...claims]),
        selectBinomialCountFocus(['mass', 'cumulative'])]
};
export const BinomialEventProbabilityViewSchema = {} as const;
export type BinomialEventProbabilityViewConfig = ConfigFromSchema<typeof BinomialEventProbabilityViewSchema>;
