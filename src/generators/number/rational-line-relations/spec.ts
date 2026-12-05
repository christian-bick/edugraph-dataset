import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const relations = [
    [[Area.Addition, Area.AbsoluteNumberMagnitude], 'directed-sum'],
    [[Area.Subtraction, Area.Addition, Area.InverseElement], 'subtract-as-inverse']
] as const;
const choices = relations.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'rational-line-relations',
    generalLabels: [
        Scope.RationalNumbers, Scope.NumbersWithNegatives, Scope.NumbersWithZero,
        Scope.NumbersSmaller5, Scope.TwoOperands
    ]
};

export const RationalLineRelationsGeneratorSchema = {
    relation: [[...new Set(choices.flat())], selectExactLabelSetMap(relations), choices]
} as const;
export type RationalLineRelationsGeneratorConfig = ConfigFromSchema<typeof RationalLineRelationsGeneratorSchema>;
