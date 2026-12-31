import {Area, Scope} from 'edugraph-ts';
import {hasLabel, selectExactMatch} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {rangeChoices, rangeLabels, resolveOperation, resolveRange, strategyContext, widths} from './profiles.ts';

const bandLabels = [...strategyContext, ...rangeLabels, ...widths.supported];

export const spec: GeneratorSpec = {
    generatorId: 'arithmetic-known-fact-derivation',
    compatibility: [generatorLabelRule('known-fact-strategy', strategyContext, selected => {
        const commutative = selected(Area.CommutativeLaw);
        const associative = selected(Area.AssociativeLaw);
        const scaling = selected(Area.PlaceValue);
        const multiplication = selected(Area.MultiplicationKnownFactDerivation);
        if (Number(commutative) + Number(associative) + Number(scaling) > 1) return false;
        if ((commutative || scaling) && (!multiplication || !selected(Scope.TwoOperands))) return false;
        if (associative && (!multiplication || !selected(Scope.ThreeOperands))) return false;
        return !selected(Scope.ThreeOperands) || associative;
    }), generatorLabelRule('known-fact-canonical-band', bandLabels, selected =>
        widths.select(bandLabels.filter(selected)) !== undefined)],
    generalLabels: [
        Area.Equation,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.IntegerNumbers,
        Scope.NumbersWithoutNegatives,
        Scope.NumbersWithoutZero
    ]
};

export const ArithmeticKnownFactDerivationGeneratorSchema = {
    operation: [[Area.MultiplicationKnownFactDerivation, Area.DivisionKnownFactDerivation], resolveOperation],
    arity: [[Scope.TwoOperands, Scope.ThreeOperands], selectExactMatch],
    useCommutativeLaw: [[Area.CommutativeLaw], hasLabel(Area.CommutativeLaw)],
    useAssociativeLaw: [[Area.AssociativeLaw], hasLabel(Area.AssociativeLaw)],
    usePlaceValueScaling: [
        [
            Area.PlaceValue,
            Scope.SingleDigitSmallestOperand
        ],
        hasLabel(Area.PlaceValue),
        [
            [Scope.SingleDigitSmallestOperand],
            [Area.PlaceValue, Scope.SingleDigitSmallestOperand]
        ]
    ],
    range: [rangeLabels, resolveRange, rangeChoices],
    largestOperandDigits: widths.field
} as const;

export type ArithmeticKnownFactDerivationGeneratorConfig = ConfigFromSchema<
    typeof ArithmeticKnownFactDerivationGeneratorSchema
>;
