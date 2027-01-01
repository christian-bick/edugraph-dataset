import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Area.Equation, Area.RelationSatisfaction, Area.IntersectionRelation, Area.OrderedCoordinatePair], 'correspondence'],
    [[Area.EquationSolving, Area.NumericApproximation, Scope.SingleVariable], 'approximation'],
    [[Area.AffineExpressionDependence, Area.EquationSolving, Area.NumericSubstitution, Area.RelationSatisfaction, Scope.SingleVariable], 'exact-trials'],
    [[Area.AffineExpressionDependence, Area.EquationSolving, Area.IntersectionRelation, Scope.SingleVariable], 'exact-graph'],
    [[Area.QuadraticExpressionDependence, Area.EquationSolving, Area.NumericSubstitution, Area.RelationSatisfaction, Scope.SingleVariable], 'exact-quadratic-trials'],
    [[Area.QuadraticExpressionDependence, Area.EquationSolving, Area.IntersectionRelation, Scope.SingleVariable], 'exact-quadratic-graph']
] as const;
export const spec: GeneratorSpec = {generatorId: 'function-intersections', generalLabels: [Area.NumericFunction]};
export const FunctionIntersectionsGeneratorSchema = {
    profile: [[...new Set(profiles.flatMap<string>(([labels]) => labels))], selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)]
} as const;
export type FunctionIntersectionsGeneratorConfig = ConfigFromSchema<typeof FunctionIntersectionsGeneratorSchema>;
