import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.Cube, Area.VolumeCalculation], 'cube-volume'],
    [[Area.Prism, Area.VolumeCalculation], 'prism-volume'],
    [[Area.Cube, Area.SurfaceAreaCalculation], 'cube-surface'],
    [[Area.Prism, Area.SurfaceAreaCalculation], 'prism-surface']
] as const;

export const spec: GeneratorSpec = {
    generatorId: 'joined-prism-measures', generalLabels: [Area.ShapeDecomposition, Area.Addition],
    compatibility: [{
        id: 'joined-prism-selected-components',
        description: 'Use the explicit cube variant for a target asking for cube components.',
        dependencies: [{scope: 'target', label: Area.Cube}, {scope: 'generator', label: Area.Cube}],
        predicate: labels => labels.has('target', Area.Cube) === labels.has('generator', Area.Cube)
    }]
};
export const JoinedPrismMeasuresGeneratorSchema = {
    profile: [[...new Set(profiles.flatMap<string>(([labels]) => labels))], selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type JoinedPrismMeasuresGeneratorConfig = ConfigFromSchema<typeof JoinedPrismMeasuresGeneratorSchema>;
