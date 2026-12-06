import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const evidenceSources = [[Scope.ObservedDataEvidence, 'observed'], [Scope.SimulationEvidence, 'simulated']] as const;

export const spec: ViewSpec = {
    viewId: 'frequency-probability-estimate',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('estimate-from-repeated-trials', [Area.RandomExperiment, Area.RelativeFrequency, Ability.ProcedureExecution]),
        {
            id: 'frequency-estimate-evidence-source',
            dependencies: [
                {scope: 'generator', label: Area.ParameterEstimation},
                {scope: 'generator', label: Area.SamplingSimulation},
                {scope: 'view', label: Scope.ObservedDataEvidence},
                {scope: 'view', label: Scope.SimulationEvidence}
            ],
            predicate: labels => labels.exact('generator', Area.ParameterEstimation) === labels.exact('view', Scope.ObservedDataEvidence)
                && labels.exact('generator', Area.SamplingSimulation) === labels.exact('view', Scope.SimulationEvidence)
        }
    ]
};

export const FrequencyProbabilityEstimateViewSchema = {
    evidence: [evidenceSources.map(([label]) => label), selectExactLabelMap(evidenceSources), evidenceSources.map(([label]) => [label])]
} as const;
export type FrequencyProbabilityEstimateViewConfig = ConfigFromSchema<typeof FrequencyProbabilityEstimateViewSchema>;
