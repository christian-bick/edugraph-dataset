import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.Translation], 'head-to-tail'],
    [[Area.Parallelogram], 'parallelogram'],
    [[Area.Difference], 'difference'],
    [[Area.VectorMagnitude], 'compare'],
    [[Area.VectorMagnitude, Area.VectorDirection], 'polar'],
    [[Area.InverseElement], 'inverse']
] as const;
const labels = profiles.map(([variant]) => variant);

export const spec: GeneratorSpec = {
    generatorId: 'geometric-vector-pair',
    generalLabels: [Area.GeometricVectorCombination],
    compatibility: [{
        id: 'preserve-vector-construction',
        dependencies: [...new Set(labels.flat())].flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => [...new Set(labels.flat())].every(label =>
            context.exact('target', label) === context.exact('generator', label))
    }]
};
export const GeometricVectorPairGeneratorSchema = {
    construction: [[...new Set(labels.flat())], selectExactLabelSetMap(profiles), labels]
} as const;
export type GeometricVectorPairGeneratorConfig = ConfigFromSchema<typeof GeometricVectorPairGeneratorSchema>;
