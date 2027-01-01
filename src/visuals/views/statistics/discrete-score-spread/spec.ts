import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ProcedureExecution, Ability.ResultInterpretation];
export const spec: ViewSpec = {viewId: 'discrete-score-spread', generalLabels: claims,
    compatibility: [requireTargetLabels('standard-deviation-of-discrete-law', [Area.DiscreteProbabilityDistribution, Area.RandomVariableStandardDeviation, ...claims])]};
export const DiscreteScoreSpreadViewSchema = {} as const;
export type DiscreteScoreSpreadViewConfig = ConfigFromSchema<typeof DiscreteScoreSpreadViewSchema>;
