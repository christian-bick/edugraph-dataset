import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'repeated-chance-runs',
    generalLabels: [Area.RelativeFrequency]
};
const profiles = [
    [[Area.SamplingSimulation, Area.MonteCarloEstimation, Scope.SimulationEvidence], 'simulation'],
    [[Area.LawOfLargeNumbers, Area.RepeatedIndependentTrials, Scope.ObservedDataEvidence], 'observation']
] as const;
const labelSets = profiles.map(([labels]) => labels);
export const RepeatedChanceRunsGeneratorSchema = {
    source: [[...new Set(labelSets.flat())], selectExactLabelSetMap(profiles), labelSets]
} as const;
export type RepeatedChanceRunsGeneratorConfig = ConfigFromSchema<typeof RepeatedChanceRunsGeneratorSchema>;
