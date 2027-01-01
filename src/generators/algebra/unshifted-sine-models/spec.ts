import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'unshifted-sine-models',
    generalLabels: [Area.AlgebraicModeling, Area.FunctionPeriodicity, Area.OscillationParameters, Area.Sine, Scope.RadianScale]
};
export const UnshiftedSineModelsGeneratorSchema = {} as const;
export type UnshiftedSineModelsGeneratorConfig = ConfigFromSchema<typeof UnshiftedSineModelsGeneratorSchema>;
