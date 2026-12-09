import {Area} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const roles = [[Area.Term, 'term'], [Area.Factor, 'factor'], [Area.Coefficient, 'coefficient'], [Area.Subexpression, 'composite']] as const;
const claims = roles.map(([label]) => label);
export const spec: GeneratorSpec = {
    generatorId: 'contextual-algebra-expressions', generalLabels: [Area.AlgebraicExpression],
    compatibility: [{
        id: 'preserve-contextual-expression-role',
        dependencies: claims.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const ContextualAlgebraExpressionsGeneratorSchema = {
    role: [claims, selectExactLabelMap(roles)]
} as const;
export type ContextualAlgebraExpressionsGeneratorConfig = ConfigFromSchema<typeof ContextualAlgebraExpressionsGeneratorSchema>;
