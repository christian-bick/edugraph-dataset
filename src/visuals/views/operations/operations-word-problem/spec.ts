import {wordProblemArray} from '../arithmetic-word-problem-helpers.ts';
import {rejectTargetLabels} from '../../../../lib/target-policies.ts';
import {ViewSpec} from '../../../../types/view-spec.ts';
import {Ability, deductAdmitting, Scope} from 'edugraph-ts';
import { ConfigFromSchema } from '../../../../types/schema.ts';

export const spec: ViewSpec<typeof OperationsWordProblemViewSchema, 'operations-word-problem'> = {
    viewId: 'operations-word-problem',
    formsNumberArray: wordProblemArray,
    compatibility: [
        rejectTargetLabels('word-problem-domain', [
            ...deductAdmitting([Scope.NumbersLarger20]),
            ...deductAdmitting([Scope.NumbersWithNegatives])
        ])
    ],
    generalLabels: [
        Ability.TextualReception,
        Scope.ArabicNumerals,
        Scope.VisualNumbers
    ]
};


export const OperationsWordProblemViewSchema = {} as const;

export type OperationsWordProblemViewConfig = ConfigFromSchema<typeof OperationsWordProblemViewSchema>;
