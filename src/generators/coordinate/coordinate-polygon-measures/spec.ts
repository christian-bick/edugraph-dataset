import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.Polygon, Area.PerimeterCalculation, Area.CoordinateDistance], 'perimeter'],
    [[Area.AreaCalculation, Area.Triangle], 'triangle-area'],
    [[Area.AreaCalculation, Area.Rectangle], 'rectangle-area']
] as const;
const choices = profiles.map(([labels]) => labels);
const claims = [...new Set(choices.flat())];

export const spec: GeneratorSpec = {
    generatorId: 'coordinate-polygon-measures', generalLabels: [],
    compatibility: [{
        id: 'preserve-coordinate-polygon-measure',
        dependencies: claims.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const CoordinatePolygonMeasuresGeneratorSchema = {
    measure: [claims, selectExactLabelSetMap(profiles), choices]
} as const;
export type CoordinatePolygonMeasuresGeneratorConfig = ConfigFromSchema<typeof CoordinatePolygonMeasuresGeneratorSchema>;
