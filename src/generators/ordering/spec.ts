import {GeneratorSpec} from '../../types/generator-spec.ts';
import {Area, deductCompatible, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../types/schema.ts';
import {hasLabel} from '../../lib/resolvers.ts';
import {resolveRangeFromLabels} from '../../lib/ontology.ts';
import {generatorLabelRule} from '../compatibility-rules.ts';

export const spec: GeneratorSpec = {
    generatorId: 'ordering',
    generalLabels: [
        Area.NumericOrder,
        Scope.IntegerNumbers,
        Scope.Base10,
    ],
    compatibility: [generatorLabelRule('ordering-million-zero-range', [
        Scope.NumbersSmaller1000000, Scope.NumbersWithZero, Scope.NumbersLarger5,
        Scope.NumbersLarger10, Scope.NumbersLarger20
    ], selected => !selected(Scope.NumbersSmaller1000000) || !selected(Scope.NumbersWithZero)
        || ![Scope.NumbersLarger5, Scope.NumbersLarger10, Scope.NumbersLarger20].some(selected))]
};


export const OrderingGeneratorSchema = {
    requireNegative: [
        [Scope.NumbersWithNegatives, Scope.NumbersWithoutNegatives],
        hasLabel(Scope.NumbersWithNegatives),
        [[Scope.NumbersWithNegatives], [Scope.NumbersWithoutNegatives]]
    ],
    requireZero: [
        [Scope.NumbersWithZero, Scope.NumbersWithoutZero],
        hasLabel(Scope.NumbersWithZero),
        [[Scope.NumbersWithZero], [Scope.NumbersWithoutZero]]
    ],
    range: [
        [...deductCompatible([Scope.NumbersLargerZero, Scope.NumbersSmaller100]), Scope.NumbersSmaller1000000],
        resolveRangeFromLabels
    ]
} as const;

export type OrderingGeneratorConfig = ConfigFromSchema<typeof OrderingGeneratorSchema>;
