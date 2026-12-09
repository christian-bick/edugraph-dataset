import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.MatrixOperationIdentities,Area.ZeroMatrix,Area.IdentityElement], 'zero-addition'],
    [[Area.ZeroMatrix,Area.RowColumnProduct], 'zero-product'],
    [[Area.MatrixOperationIdentities,Area.IdentityMatrix,Area.IdentityElement], 'multiplicative-identity']
] as const;
const choices = profiles.map(([labels]) => labels);
const claims = [...new Set(choices.flat())];
export const spec: GeneratorSpec = {
    generatorId: 'matrix-special-elements', generalLabels: [],
    compatibility: [{
        id: 'preserve-special-matrix-role',
        dependencies: claims.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const MatrixSpecialElementsGeneratorSchema = {
    role: [claims, selectExactLabelSetMap(profiles), choices]
} as const;
export type MatrixSpecialElementsGeneratorConfig = ConfigFromSchema<typeof MatrixSpecialElementsGeneratorSchema>;
