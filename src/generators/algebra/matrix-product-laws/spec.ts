import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.RowColumnProduct, Area.OperationCommutativity], 'refutation'],
    [[Area.MatrixOperationIdentities, Area.OperationAssociativity], 'associativity'],
    [[Area.MatrixOperationIdentities, Area.OperationDistributivity], 'distributivity']
] as const;
export const MatrixProductLawsGeneratorSchema = {
    profile: [Array.from(new Set(profiles.flatMap<string>(([labels]) => labels))), selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type MatrixProductLawsGeneratorConfig = ConfigFromSchema<typeof MatrixProductLawsGeneratorSchema>;
export const spec: GeneratorSpec = {generatorId: 'matrix-product-laws', generalLabels: []};
