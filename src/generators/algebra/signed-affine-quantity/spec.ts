import {Area, Scope} from 'edugraph-ts';
import {hasLabel, selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';

const legacyRelations = [
    [[Area.AlgebraicModeling, Area.IndependentVariable, Area.DependentVariable], 'signed-model'],
    [[Area.AverageRateOfChange, Area.ConstantTerm], 'signed-parameters'],
    [[], 'signed-equation']
] as const;
const applicationRelations = [
    [[Area.NumericSubstitution], 'signed-prediction'],
    [[Area.EquationSolving], 'signed-inversion']
] as const;
const relations = [...legacyRelations, ...applicationRelations] as const;
const alternatives = relations.map(([labels]) => labels);
const resolveRelations = selectExactLabelSetMap(relations);
const applicationAreas = applicationRelations.map(([[label]]) => label);
const restrictedRelations = withLabelChoices(resolveRelations, {
    ...resolveRelations.labelChoices,
    kind: 'alternatives',
    restrictions: [
        {whenNone: applicationAreas, alternatives: legacyRelations.map(([labels]) => labels)},
        ...applicationRelations.map(([labels]) => ({whenAll: labels, alternatives: [labels]}))
    ]
});

export const spec: GeneratorSpec = {
    generatorId: 'signed-affine-quantity',
    generalLabels: [Area.NumericFunction, Area.Equation, Area.AffineExpressionDependence],
    compatibility: [{
        id: 'interpret-requested-affine-initial-value',
        dependencies: [{scope: 'generator', label: Area.FunctionValueAtZero}, {scope: 'target', label: Area.FunctionValueAtZero}],
        predicate: context => context.exact('generator', Area.FunctionValueAtZero) === context.exact('target', Area.FunctionValueAtZero)
    }]
};
export const SignedAffineQuantityGeneratorSchema = {
    relations: [[...new Set(alternatives.flat())], restrictedRelations, alternatives],
    varyingCoordinates: [[Scope.TwoVariables], hasLabel(Scope.TwoVariables)],
    valueAtZero: [[Area.FunctionValueAtZero], hasLabel(Area.FunctionValueAtZero)]
} as const;
export type SignedAffineQuantityGeneratorConfig = ConfigFromSchema<typeof SignedAffineQuantityGeneratorSchema>;
