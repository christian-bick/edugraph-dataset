import {wordProblemArray} from '../arithmetic-word-problem-helpers.ts';
import {rejectTargetLabels} from '../../../../lib/target-policies.ts';
import {Ability, Area, deductAdmitting, Scope} from 'edugraph-ts';
import {ConfigFromSchema} from '../../../../types/schema.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec<typeof OperationsWordProblemInversionViewSchema, 'operations-word-problem-inversion'> = {
    viewId: 'operations-word-problem-inversion',
    formsNumberArray: wordProblemArray,
    compatibility: [
        rejectTargetLabels('word-problem-inversion-domain', [
            ...deductAdmitting([Scope.NumbersLarger20]),
            ...deductAdmitting([Scope.NumbersWithNegatives]),
            ...deductAdmitting([
                Area.CommutativeLaw,
                Area.AssociativeLaw,
                Area.DistributiveLaw
            ])
        ])
    ],
    generalLabels: [
        Ability.TextualReception,
        Ability.ProcedureInversion,
        Scope.ArabicNumerals,
        Scope.VisualNumbers
    ]
};

export const OperationsWordProblemInversionViewSchema = {} as const;
export type OperationsWordProblemInversionViewConfig = ConfigFromSchema<
    typeof OperationsWordProblemInversionViewSchema
>;
