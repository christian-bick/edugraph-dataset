import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.RelationSatisfaction, Area.Rectangle, Area.ProportionalScaling, Scope.TwoVariables], 'page-grid'],
    [[Area.RelationSatisfaction, Area.RectangularPrism, Area.VolumeCalculation, Scope.ThreeVariables], 'box'],
    [[Area.ConstrainedOptimization, Area.Rectangle, Area.PerimeterCalculation, Area.AreaCalculation, Scope.TwoVariables], 'rectangular-yard'],
    [[Area.ConstrainedOptimization, Area.RectangularPrism, Area.VolumeCalculation, Area.SurfaceAreaCalculation, Scope.ThreeVariables], 'box']
] as const;
const labels = profiles.map(([variant]) => variant);

export const spec: GeneratorSpec = {generatorId: 'geometric-design-constraints', generalLabels: [Area.ConstraintSystem]};
export const GeometricDesignConstraintsGeneratorSchema = {
    profile: [[...new Set(labels.flat())], selectExactLabelSetMap(profiles), labels]
} as const;
export type GeometricDesignConstraintsGeneratorConfig = ConfigFromSchema<typeof GeometricDesignConstraintsGeneratorSchema>;
