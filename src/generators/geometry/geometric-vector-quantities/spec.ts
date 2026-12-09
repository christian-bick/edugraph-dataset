import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.Vector], 'quantity'],
    [[Area.VectorNotation], 'notation'],
    [[Area.VectorComponents, Area.Subtraction], 'displacement']
] as const;
const choices = profiles.map(([labels]) => labels);
const claims = [...new Set(choices.flat())];
export const spec: GeneratorSpec = {
    generatorId: 'geometric-vector-quantities', generalLabels: [],
    compatibility: [{
        id: 'preserve-physical-vector-quantity',
        dependencies: claims.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const GeometricVectorQuantitiesGeneratorSchema = {
    focus: [claims, selectExactLabelSetMap(profiles), choices]
} as const;
export type GeometricVectorQuantitiesGeneratorConfig = ConfigFromSchema<typeof GeometricVectorQuantitiesGeneratorSchema>;
