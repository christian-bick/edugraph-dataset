import {Ability, Area, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-equivalence-explanation-model',
    generalLabels: [Scope.VisualNumbers, Scope.SingleFrameOfReference, Ability.Formalization,
        Ability.ProcedureUnderstanding, Scope.ArabicNumerals, Scope.Base10, Scope.NumbersWithoutZero],
    compatibility: [{
        id: 'equivalence-explanation-multiplication',
        dependencies: [Area.Multiplication, Scope.NonUnitFractions, Scope.ImproperFractions].map(label => ({scope: 'generator' as const, label})),
        predicate: labels => labels.has('generator', Area.Multiplication)
            && !(labels.exact('generator', Scope.NonUnitFractions) && labels.exact('generator', Scope.ImproperFractions))
    }]
};
export const FractionsEquivalenceExplanationModelViewSchema = {} as const;
export type FractionsEquivalenceExplanationModelViewConfig = ConfigFromSchema<typeof FractionsEquivalenceExplanationModelViewSchema>;
