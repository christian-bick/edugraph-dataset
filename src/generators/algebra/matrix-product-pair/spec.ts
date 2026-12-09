import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const product = [Area.RowColumnProduct, Area.MatrixConformability] as const;
const profiles = [
    [product, 'matrix'],
    [[...product, Area.VectorComponents], 'column'],
    [[Area.MatrixRepresentationOfLinearMap, Area.FunctionCorrespondence, Area.VectorComponents], 'image']
] as const;
const labels = profiles.map(([variant]) => variant);
const claims = [...new Set(labels.flat())];

export const spec: GeneratorSpec = {
    generatorId: 'matrix-product-pair',
    generalLabels: [],
    compatibility: [{
        id: 'preserve-matrix-product-purpose',
        dependencies: claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const MatrixProductPairGeneratorSchema = {
    shape: [claims, selectExactLabelSetMap(profiles), labels]
} as const;
export type MatrixProductPairGeneratorConfig = ConfigFromSchema<typeof MatrixProductPairGeneratorSchema>;
