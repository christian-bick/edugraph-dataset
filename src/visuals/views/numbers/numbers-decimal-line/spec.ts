import {Ability, Area, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'numbers-decimal-line',
    compatibility: [{
        id: 'numbers-decimal-line-notation',
        dependencies: [{scope: 'generator', label: Scope.ProperFractions}],
        predicate: labels => !labels.has('generator', Scope.ProperFractions)
    }],
    generalLabels: [
        Area.NumerationWithDecimals,
        Scope.Numberline,
        Scope.SingleFrameOfReference,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithZero,
        Ability.VisualArticulation
    ]
};

export const NumbersDecimalLineViewSchema = {} as const;

export type NumbersDecimalLineViewConfig = ConfigFromSchema<
    typeof NumbersDecimalLineViewSchema
>;
