import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'affine-proportionality-candidates',
    generalLabels: [Area.NumericFunction, Area.Equation, Area.ProportionIdentification]
};

export const AffineProportionalityCandidatesGeneratorSchema = {} as const;
export type AffineProportionalityCandidatesGeneratorConfig = ConfigFromSchema<typeof AffineProportionalityCandidatesGeneratorSchema>;
