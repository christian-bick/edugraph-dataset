import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.ProcedureExecution, Ability.ResultInterpretation];

export const spec: ViewSpec = {
    viewId: 'repeated-sample-estimates',
    generalLabels: abilities,
    compatibility: [
        requireTargetLabels('compare-repeated-sample-statistics', [Area.SampleStatistic, Area.StatisticalVariability, ...abilities]),
        {
            id: 'retain-selected-sample-provenance',
            dependencies: [
                {scope: 'generator', label: Area.SimpleRandomSampling},
                {scope: 'generator', label: Area.SamplingSimulation},
                {scope: 'view', label: Scope.SimulationEvidence}
            ],
            predicate(labels) {
                const model = labels.has('generator', Area.SamplingSimulation);
                const roster = labels.has('generator', Area.SimpleRandomSampling);
                return model !== roster && labels.has('view', Scope.SimulationEvidence) === model;
            }
        }
    ]
};
export const RepeatedSampleEstimatesViewSchema = {
    simulated: [[Scope.SimulationEvidence], hasLabel(Scope.SimulationEvidence), [[], [Scope.SimulationEvidence]]]
} as const;
export type RepeatedSampleEstimatesViewConfig = ConfigFromSchema<typeof RepeatedSampleEstimatesViewSchema>;
