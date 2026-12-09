import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.InequalitySolving], 'single'],
    [[Area.SystemOfInequalities, Area.SystemSolving, Area.SetIntersection], 'system']
] as const;
export const spec: GeneratorSpec = {
    generatorId: 'planar-linear-inequalities',
    generalLabels: [Scope.TwoVariables, Area.AffineExpressionDependence, Area.OrderedCoordinatePair]
};
export const PlanarLinearInequalitiesGeneratorSchema = {
    profile: [profiles.flatMap(([labels]) => [...labels]), selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type PlanarLinearInequalitiesGeneratorConfig = ConfigFromSchema<typeof PlanarLinearInequalitiesGeneratorSchema>;
