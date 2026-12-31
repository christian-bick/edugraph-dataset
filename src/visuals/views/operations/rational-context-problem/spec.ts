import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-context-problem',
    generalLabels: [Ability.ProcedureExecution, Ability.TextualReception, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [
        requireTargetLabels('signed-rational-story-problem', [
            Area.ArithmeticEvaluation, Scope.RationalNumbers, Scope.NumbersWithNegatives, Ability.ProcedureExecution, Ability.TextualReception
        ]),
        {
            id: 'nonzero-calculation',
            dependencies: [{scope: 'generator', label: Scope.NumbersWithZero}],
            predicate: labels => !labels.has('generator', Scope.NumbersWithZero)
        }
    ]
};

export const RationalContextProblemViewSchema = {} as const;
export type RationalContextProblemViewConfig = ConfigFromSchema<typeof RationalContextProblemViewSchema>;
