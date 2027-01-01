import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {chanceProfileSchema} from '../chance-profile-schema.ts';

const distributions = [
    [[Area.ClassicalProbability, Area.DiscreteUniformDistribution], 'uniform'],
    [[Area.ProbabilityEvent, Area.DiscreteProbabilityDistribution], 'weighted']
] as const;
export const spec: GeneratorSpec = {generatorId: 'finite-event-weights', generalLabels: []};
export const FiniteEventWeightsGeneratorSchema = chanceProfileSchema(distributions);
export type FiniteEventWeightsGeneratorConfig = ConfigFromSchema<typeof FiniteEventWeightsGeneratorSchema>;
