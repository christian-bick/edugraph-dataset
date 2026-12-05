import {Ability, Area, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'numbers-decimal-to-fraction',
    compatibility: [{
        id: 'numbers-decimal-to-fraction-notation',
        dependencies: [{scope: 'generator', label: Scope.ProperFractions}],
        predicate: labels => labels.has('generator', Scope.ProperFractions)
    }],
    generalLabels: [
        Area.DecimalEquivalence,
        Area.FractionNotation,
        Scope.EqualShares,
        Scope.Equal,
        Scope.SingleFrameOfReference,
        Scope.VisualNumbers,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithZero,
        Ability.Interpretation
    ]
};

export const NumbersDecimalToFractionViewSchema = {} as const;

export type NumbersDecimalToFractionViewConfig = ConfigFromSchema<
    typeof NumbersDecimalToFractionViewSchema
>;
