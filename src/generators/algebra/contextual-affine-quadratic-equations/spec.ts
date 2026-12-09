import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const cases = [
    [[Area.AffineExpressionDependence], 'affine'], [[Area.QuadraticExpressionDependence], 'quadratic']
] as const;
const labelSets = cases.map(([labels]) => labels);
const claims = [...new Set(labelSets.flat())];
export const spec: GeneratorSpec = {
    generatorId: 'contextual-affine-quadratic-equations',
    generalLabels: [Area.AlgebraicModeling, Area.Equation, Area.EquationSolving, Scope.SingleVariable],
    compatibility: [{
        id: 'preserve-contextual-equation-family',
        dependencies: claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const ContextualAffineQuadraticEquationsGeneratorSchema = {
    profile: [claims, selectExactLabelSetMap(cases), labelSets]
} as const;
export type ContextualAffineQuadraticEquationsGeneratorConfig = ConfigFromSchema<typeof ContextualAffineQuadraticEquationsGeneratorSchema>;
