import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const choices = [
    [[Area.MeasuringLength, Scope.MeterScale], 'length'],
    [[Area.MeasuringWeight, Scope.KilogramScale], 'mass']
] as const;
const labels = choices.map(([bundle]) => bundle);

export const spec: GeneratorSpec = {
    generatorId: 'contextual-measurement-sources',
    generalLabels: [Scope.ProvidedMeasurement]
};

export const ContextualMeasurementSourcesGeneratorSchema = {
    measure: [labels.flat(), selectExactLabelSetMap(choices), labels]
} as const;

export type ContextualMeasurementSourcesGeneratorConfig = ConfigFromSchema<typeof ContextualMeasurementSourcesGeneratorSchema>;
