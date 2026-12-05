import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const movementRelations = [
    [[Area.Addition, Area.AbsoluteNumberMagnitude], 'directed-sum'],
    [[Area.Subtraction, Area.Addition, Area.InverseElement], 'subtract-as-inverse']
] as const;
const relations = [
    ...movementRelations,
    [[Area.DistanceCalculation, Area.AbsoluteNumberMagnitude, Area.Subtraction], 'distance']
] as const;
const labels = [...new Set(relations.flatMap(([labels]) => [...labels]))];
const fallbackChoices = movementRelations.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'rational-line-relations',
    generalLabels: [
        Scope.RationalNumbers, Scope.NumbersWithNegatives, Scope.NumbersWithZero,
        Scope.NumbersSmaller5, Scope.TwoOperands
    ]
};

export const RationalLineRelationsGeneratorSchema = {
    relation: [labels, selectExactLabelSetMap(relations), fallbackChoices]
} as const;
export type RationalLineRelationsGeneratorConfig = ConfigFromSchema<typeof RationalLineRelationsGeneratorSchema>;
