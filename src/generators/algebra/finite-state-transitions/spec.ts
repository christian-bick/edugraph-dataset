import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const powers = [Area.RowColumnProduct, Area.Iteration, Area.MarkovStateDistribution] as const;
const profiles = [
    [powers, 'power'],
    [[Area.MatrixStructure, Area.SequenceConvergence], 'limit'],
    [[Area.StationaryDistribution], 'invariant']
] as const;
export const spec: GeneratorSpec = {
    generatorId: 'finite-state-transitions',
    generalLabels: [Area.MarkovTransitionMatrix]
};
export const FiniteStateTransitionsGeneratorSchema = {
    profile: [[...powers, Area.MatrixStructure, Area.SequenceConvergence, Area.StationaryDistribution], selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type FiniteStateTransitionsGeneratorConfig = ConfigFromSchema<typeof FiniteStateTransitionsGeneratorSchema>;
