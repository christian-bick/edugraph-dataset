import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const cases = [
    [[Area.AlgebraicFactorization, Area.FunctionZeros], 'zeros'],
    [[Area.CompletingSquare, Area.FunctionExtrema, Area.FunctionSymmetry], 'vertex']
] as const;
const labelSets = cases.map(([labels]) => labels);
const claims = [...new Set(labelSets.flat())];
export const spec: GeneratorSpec = {
    generatorId: 'contextual-quadratic-forms',
    generalLabels: [Area.QuadraticExpressionDependence, Scope.SymbolicAlgebraicRepresentation],
    compatibility: [{
        id: 'preserve-quadratic-revealed-property',
        dependencies: claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const ContextualQuadraticFormsGeneratorSchema = {
    task: [claims, selectExactLabelSetMap(cases), labelSets]
} as const;
export type ContextualQuadraticFormsGeneratorConfig = ConfigFromSchema<typeof ContextualQuadraticFormsGeneratorSchema>;
