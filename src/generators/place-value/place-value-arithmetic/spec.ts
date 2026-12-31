import {Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {coefficientLabels, resolveCoefficientPresence} from './coefficient-profile.ts';
import {originalOperandLabels, originalOperandConstraintLabels, resolveOriginalSingleDigit,
    resolveOriginalTwoDigit, resolveOriginalMultipleOf10} from './operand-domain.ts';
import {admitsNativePair, operationLabels, operationChoices, resolveOperation, resolveMultipleOf10Presence} from './operation-profile.ts';
import {placeValueRangeLabels, placeValueRangeChoices, resolvePlaceValueRange} from './range-profile.ts';
import {primaryWidthLabels, primaryWidthChoices, resolvePrimaryWidth} from './width-profile.ts';
import {resolveResultZero} from './zero-result.ts';

export {placeValueOperation} from './operation-profile.ts';

const nativeLabels = [...operationLabels, Area.IntegerRegrouping, Scope.MultiplesOf10,
    ...primaryWidthLabels, ...coefficientLabels, ...placeValueRangeLabels];
export const spec: GeneratorSpec<typeof PlaceValueArithmeticGeneratorSchema> = {
    generatorId: 'place-value-arithmetic',
    compatibility: [{
        id: 'place-value-native-width-profile',
        dependencies: [
            ...nativeLabels.map(label => ({scope: 'generator' as const, label})),
            ...[...originalOperandLabels, Scope.NumbersWithZero].map(label => ({scope: 'target' as const, label}))
        ],
        predicate: query => admitsNativePair(
            label => query.exact('generator', label),
            label => query.exact('target', label)
        )
    }],
    generalLabels: [Area.PlaceValue, Scope.TwoOperands, Scope.IntegerNumbers,
        Scope.Base10, Scope.NumbersWithoutNegatives]
};

export const PlaceValueArithmeticGeneratorSchema = {
    operation: [operationLabels, resolveOperation, operationChoices],
    requireRegrouping: [[Area.IntegerRegrouping], hasLabel(Area.IntegerRegrouping)],
    requireSingleDigitSmallest: [originalOperandConstraintLabels, resolveOriginalSingleDigit],
    requireTwoDigitLargest: [originalOperandConstraintLabels, resolveOriginalTwoDigit],
    requireMultipleOf10: [[Scope.MultiplesOf10], resolveOriginalMultipleOf10],
    multipleOf10Presence: [[Scope.MultiplesOf10], resolveMultipleOf10Presence, [[], [Scope.MultiplesOf10]]],
    requireZero: [[Scope.NumbersWithZero], resolveResultZero],
    range: [placeValueRangeLabels, resolvePlaceValueRange, placeValueRangeChoices],
    largestOperandProfile: [primaryWidthLabels, resolvePrimaryWidth, primaryWidthChoices],
    coefficientPresence: [coefficientLabels, resolveCoefficientPresence, coefficientLabels.map(label => [label])]
} as const;

export type PlaceValueArithmeticGeneratorConfig = ConfigFromSchema<typeof PlaceValueArithmeticGeneratorSchema>;
