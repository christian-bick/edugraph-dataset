import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-mathematical-problem',
    generalLabels: [Ability.ProcedureExecution, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [requireTargetLabels('signed-rational-arithmetic-problem', [
        Area.ArithmeticEvaluation, Scope.RationalNumbers, Scope.NumbersWithNegatives, Ability.ProcedureExecution
    ])]
};

export const RationalMathematicalProblemViewSchema = {} as const;
export type RationalMathematicalProblemViewConfig = ConfigFromSchema<typeof RationalMathematicalProblemViewSchema>;
