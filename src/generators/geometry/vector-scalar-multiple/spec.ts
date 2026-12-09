import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [[[], 'drawing'], [[Area.VectorComponents], 'components'],
    [[Area.VectorMagnitude], 'magnitude'], [[Area.VectorDirection], 'direction']] as const;
const labels = profiles.map(([variant]) => variant);

export const spec: GeneratorSpec = {
    generatorId: 'vector-scalar-multiple',
    generalLabels: [Area.ScalarVectorMultiplication]
};
export const VectorScalarMultipleGeneratorSchema = {
    quantity: [[...new Set(labels.flat())], selectExactLabelSetMap(profiles), labels]
} as const;
export type VectorScalarMultipleGeneratorConfig = ConfigFromSchema<typeof VectorScalarMultipleGeneratorSchema>;
