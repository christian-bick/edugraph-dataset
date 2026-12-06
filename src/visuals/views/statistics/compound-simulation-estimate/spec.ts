import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'compound-simulation-estimate',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('estimate-from-compound-simulation', [Area.SamplingSimulation, Area.MonteCarloEstimation, Scope.SimulationEvidence])]
};

export const CompoundSimulationEstimateViewSchema = {} as const;
export type CompoundSimulationEstimateViewConfig = ConfigFromSchema<typeof CompoundSimulationEstimateViewSchema>;
