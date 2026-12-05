import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const legacyRelations = [
    [[Area.DistributingLinearCombinations], 'distribution'],
    [[Area.CollectingLinearTerms], 'collection'],
    [[Area.AlgebraicEquivalence, Area.AssociativeLaw], 'association'],
    [[Area.AlgebraicEquivalence, Area.CommutativeLaw], 'commutation'],
    [[Area.AlgebraicEquivalence], 'normalization']
] as const;

const relations = [...legacyRelations,
    [[Area.DistributingLinearCombinations, Scope.RationalNumbers], 'rational-distribution'],
    [[Area.CollectingLinearTerms, Area.Addition, Scope.RationalNumbers], 'grouped-addition'],
    [[Area.CollectingLinearTerms, Area.Subtraction, Scope.RationalNumbers], 'grouped-subtraction']
] as const;

export const spec: GeneratorSpec = {generatorId: 'algebra-expression-equivalence', generalLabels: [Area.AlgebraicExpression]};
export const AlgebraExpressionEquivalenceGeneratorSchema = {
    relation: [[...new Set(relations.flatMap<string>(([labels]) => labels))], selectExactLabelSetMap(relations),
        legacyRelations.map(([labels]) => labels)]
} as const;
export type AlgebraExpressionEquivalenceGeneratorConfig = ConfigFromSchema<typeof AlgebraExpressionEquivalenceGeneratorSchema>;
