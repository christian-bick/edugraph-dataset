import {Ability, Area, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'numbers-fraction-line-explanation',
    generalLabels: [
        Scope.Numberline,
        Scope.SingleFrameOfReference,
        Ability.Formalization,
        Ability.ProcedureUnderstanding,
        Scope.ArabicNumerals,
        Scope.Base10,
        Scope.NumbersWithZero
    ],
    compatibility: [{
        id: 'equal-share-explanation-multiplication',
        dependencies: [Scope.EqualShares, Area.Multiplication, Scope.NonUnitFractions, Scope.ImproperFractions].map(label => ({scope: 'generator' as const, label})),
        // Equal-part renaming uses the displayed multiplication scaffold. The
        // separate whole-number equivalence task retains its original method.
        predicate: labels => !labels.has('generator', Scope.EqualShares)
            || labels.has('generator', Area.Multiplication)
                && !(labels.exact('generator', Scope.NonUnitFractions) && labels.exact('generator', Scope.ImproperFractions))
    }]
};

export const NumbersFractionLineExplanationViewSchema = {} as const;
export type NumbersFractionLineExplanationViewConfig = ConfigFromSchema<
    typeof NumbersFractionLineExplanationViewSchema
>;
