import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const elementary = [
    [[Area.NumericSubstitution, Area.RelationSatisfaction], 'instantiated-predicate'],
    [[Area.SolutionSet, Area.InequalitySolving], 'finite-extension'],
    [[Area.SolutionSet], 'rational-half-line'],
    [[Area.AlgebraicModeling], 'quantitative-threshold']
] as const;
const legacy = elementary.map(([labels, relation]) => [[...labels, Scope.NoExpressions], relation] as const);
const twoStep = [Scope.RationalNumbers, Scope.ExpressionOnOneSide, Scope.SingleVariable, Scope.MultiStep] as const;
const relations = [...elementary, ...legacy,
    [[...twoStep, Area.AlgebraicModeling, Area.InequalitySolving], 'two-step-model'],
    [[...twoStep, Area.SolutionSet, Area.InequalitySolving], 'two-step-graph'],
    [[...twoStep, Area.SolutionSet], 'two-step-context']
] as const;
const directions = [[[Scope.Less], 'less'], [[Scope.Greater], 'greater']] as const;
export const spec: GeneratorSpec = {generatorId: 'algebra-inequalities', generalLabels: [Area.Inequality]};
export const AlgebraInequalitiesGeneratorSchema = {
    // Both spellings preserve direct legacy resolution. Every legacy fallback
    // completes the selected relation with its explicit NoExpressions claim.
    relation: [[...new Set(relations.flatMap<string>(([labels]) => labels))], selectExactLabelSetMap(relations), legacy.map(([labels]) => labels)],
    direction: [[Scope.Less, Scope.Greater], selectExactLabelSetMap(directions), directions.map(([labels]) => labels)]
} as const;
export type AlgebraInequalitiesGeneratorConfig = ConfigFromSchema<typeof AlgebraInequalitiesGeneratorSchema>;
