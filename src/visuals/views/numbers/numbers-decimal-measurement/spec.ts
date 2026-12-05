import {Ability, Area, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'numbers-decimal-measurement',
    compatibility: [{
        id: 'numbers-decimal-measurement-notation',
        dependencies: [{scope: 'generator', label: Scope.ProperFractions}],
        predicate: labels => labels.has('generator', Scope.ProperFractions)
    }],
    generalLabels: [
        Area.DecimalEquivalence,
        Area.FractionNotation,
        Scope.MeterScale,
        Scope.EqualShares,
        Scope.Equal,
        Scope.SingleFrameOfReference,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithZero,
        Ability.Formalization
    ]
};

export const NumbersDecimalMeasurementViewSchema = {} as const;

export type NumbersDecimalMeasurementViewConfig = ConfigFromSchema<
    typeof NumbersDecimalMeasurementViewSchema
>;
