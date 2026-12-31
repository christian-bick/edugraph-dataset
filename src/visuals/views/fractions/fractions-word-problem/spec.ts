import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';
import {fractionReferenceRule, fractionReferenceSchema} from '../fraction-arithmetic-reference.ts';

export const spec: ViewSpec = {
    viewId: 'fractions-word-problem',
    generalLabels: [
        Ability.TextualReception,
        Scope.VisualNumbers,
        Ability.ProcedureExecution,
        Scope.ArabicNumerals,
        Scope.Base10
    ],
    compatibility: [requireTargetLabels('fraction-arithmetic-word-request', [Ability.TextualReception]), fractionReferenceRule]
};

export const FractionsWordProblemViewSchema = fractionReferenceSchema;

export type FractionsWordProblemViewConfig = ConfigFromSchema<
    typeof FractionsWordProblemViewSchema
>;
