import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.Circle, Area.CoordinateDistance, Area.PythagoreanTheorem, Scope.TwoVariables], 'circle-distance'],
    [[Area.Circle, Area.CompletingSquare], 'completed-circle'],
    [[Area.Parabola, Area.ConicFocus, Area.ConicDirectrix, Scope.TwoVariables], 'parabola'],
    [[Area.Ellipse, Area.ConicFocus, Area.CoordinateDistance, Scope.TwoVariables], 'ellipse'],
    [[Area.Hyperbola, Area.ConicFocus, Area.CoordinateDistance, Scope.TwoVariables], 'hyperbola']
] as const;
const choices = profiles.map(([labels]) => labels);
const claims = [...new Set(choices.flat())];
export const spec: GeneratorSpec = {
    generatorId: 'coordinate-conic-relations', generalLabels: [Area.Equation, Scope.CartesianCoordinateSystem],
    compatibility: [{
        id: 'preserve-coordinate-conic-relation',
        dependencies: claims.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const CoordinateConicRelationsGeneratorSchema = {
    relation: [claims, selectExactLabelSetMap(profiles), choices]
} as const;
export type CoordinateConicRelationsGeneratorConfig = ConfigFromSchema<typeof CoordinateConicRelationsGeneratorSchema>;
