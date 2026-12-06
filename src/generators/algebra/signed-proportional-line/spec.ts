import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'signed-proportional-line',
    generalLabels: [Area.NumericFunction, Area.Equation, Area.DirectProportionalDependence, Area.Slope]
};
export const SignedProportionalLineGeneratorSchema = {} as const;
export type SignedProportionalLineGeneratorConfig = ConfigFromSchema<typeof SignedProportionalLineGeneratorSchema>;
