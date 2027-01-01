import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.HypothesisValidation, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'simulation-run-decision',
    generalLabels: claims,
    compatibility: [requireTargetLabels('simulation-run-decision', [Area.SamplingSimulation, Area.MonteCarloEstimation,
        Area.RelativeFrequency, Scope.SimulationEvidence, ...claims])]
};
export const SimulationRunDecisionViewSchema = {} as const;
export type SimulationRunDecisionViewConfig = ConfigFromSchema<typeof SimulationRunDecisionViewSchema>;
