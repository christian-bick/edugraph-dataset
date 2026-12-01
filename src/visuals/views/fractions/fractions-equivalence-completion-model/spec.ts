import {Ability, Area, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-equivalence-completion-model',
    generalLabels: [Scope.VisualNumbers, Scope.SingleFrameOfReference, Ability.Formalization,
        Scope.ArabicNumerals, Scope.Base10, Scope.NumbersWithoutZero],
    compatibility: [{
        id: 'equivalence-completion-multiplication',
        dependencies: [{scope: 'generator', label: Area.Multiplication}],
        predicate: labels => labels.has('generator', Area.Multiplication)
    }]
};
export const FractionsEquivalenceCompletionModelViewSchema = {} as const;
export type FractionsEquivalenceCompletionModelViewConfig = ConfigFromSchema<typeof FractionsEquivalenceCompletionModelViewSchema>;
