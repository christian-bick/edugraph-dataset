import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
const evidence = [
    [Scope.ComputedEvidence, 'computed'],
    [Scope.SimulationEvidence, 'simulated']
] as const;
export const spec: ViewSpec = {
    viewId: 'model-consistency-judgment',
    generalLabels: [Ability.HypothesisValidation],
    compatibility: [
        requireTargetLabels('assess-proposed-generating-model', [Ability.HypothesisValidation]),
        {
            id: 'show-selected-model-reference',
            dependencies: [
                {scope: 'view', label: Scope.SimulationEvidence},
                {scope: 'generator', label: Area.SamplingSimulation}
            ],
            predicate: labels =>
                labels.exact('view', Scope.SimulationEvidence) === labels.exact('generator', Area.SamplingSimulation)
        }
    ]
};
export const ModelConsistencyJudgmentViewSchema = {
    evidence: [evidence.map(([scope]) => scope), selectExactLabelMap(evidence)]
} as const;
export type ModelConsistencyJudgmentViewConfig = ConfigFromSchema<typeof ModelConsistencyJudgmentViewSchema>;
