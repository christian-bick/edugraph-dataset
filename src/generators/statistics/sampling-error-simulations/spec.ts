import {Area} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
const statistics = [
    [Area.ArithmeticMean, 'mean'],
    [Area.RelativeFrequency, 'proportion']
] as const;
export const spec: GeneratorSpec = {
    generatorId: 'sampling-error-simulations',
    generalLabels: [Area.SamplingSimulation, Area.MarginOfError]
};
export const SamplingErrorSimulationsGeneratorSchema = {
    statistic: [statistics.map(([area]) => area), selectExactLabelMap(statistics)]
} as const;
export type SamplingErrorSimulationsGeneratorConfig = ConfigFromSchema<typeof SamplingErrorSimulationsGeneratorSchema>;
