import {Ability, Area, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'numbers-fraction-line-formalization',
    generalLabels: [
        Scope.Numberline,
        Scope.SingleFrameOfReference,
        Ability.Formalization,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithZero
    ],
    compatibility: [{
        id: 'equal-share-formalization-multiplication',
        dependencies: [Scope.EqualShares, Area.Multiplication, Scope.NonUnitFractions, Scope.ImproperFractions].map(label => ({scope: 'generator' as const, label})),
        predicate: labels => !labels.has('generator', Scope.EqualShares)
            || labels.has('generator', Area.Multiplication)
                && !(labels.exact('generator', Scope.NonUnitFractions) && labels.exact('generator', Scope.ImproperFractions))
    }]
};

export const NumbersFractionLineFormalizationViewSchema = {} as const;
export type NumbersFractionLineFormalizationViewConfig = ConfigFromSchema<
    typeof NumbersFractionLineFormalizationViewSchema
>;
