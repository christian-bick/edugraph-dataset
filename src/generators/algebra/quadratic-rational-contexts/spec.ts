import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

// Each family has two equally likely context shapes; an exact family request fixes the choice.
const families = [[[Area.QuadraticExpressionDependence], 'quadratic', 1], [[Area.RationalExpressionDependence], 'rational', 1]] as const;
const roles = [
    [[Area.Equation, Area.AlgebraicModeling, Area.IndependentVariable, Area.DependentVariable], 'model'],
    [[Area.Equation, Scope.TwoVariables], 'locus'],
    [[], 'dependency']
] as const;
const familyLabels = families.flatMap(([labels]) => [...labels]);
export const spec: GeneratorSpec = {
    generatorId: 'quadratic-rational-contexts', generalLabels: [Area.NumericFunction],
    compatibility: [{
        id: 'nonlinear-locus-requested-family',
        dependencies: [{scope: 'generator', label: Scope.TwoVariables},
            ...familyLabels.flatMap(label => [{scope: 'generator' as const, label}, {scope: 'target' as const, label}])],
        predicate: labels => !labels.exact('generator', Scope.TwoVariables)
            || familyLabels.some(label => labels.exact('generator', label) && labels.exact('target', label))
    }]
};
export const QuadraticRationalContextsGeneratorSchema = {
    family: [familyLabels, selectWeightedLabelSetMap(families), families.map(([labels]) => labels)],
    roles: [Array.from(new Set(roles.flatMap(([labels]) => [...labels]))), selectExactLabelSetMap(roles), [[]]]
} as const;
export type QuadraticRationalContextsGeneratorConfig = ConfigFromSchema<typeof QuadraticRationalContextsGeneratorSchema>;
