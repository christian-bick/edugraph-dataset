import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.SimilarityRelation, Area.Dilation], 'similar-arcs'],
    [[Scope.RadianScale], 'radian-ratio'],
    [[Area.CircularSector, Area.AreaCalculation, Scope.RadianScale], 'sector-share']
] as const;
const choices = profiles.map(([labels]) => labels);
const claims = [...new Set(choices.flat())];
export const spec: GeneratorSpec = {
    generatorId: 'arc-sector-measures', generalLabels: [Area.ArcSectorProportionality],
    compatibility: [{
        id: 'preserve-arc-sector-relation',
        dependencies: claims.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const ArcSectorMeasuresGeneratorSchema = {
    relation: [claims, selectExactLabelSetMap(profiles), choices]
} as const;
export type ArcSectorMeasuresGeneratorConfig = ConfigFromSchema<typeof ArcSectorMeasuresGeneratorSchema>;
