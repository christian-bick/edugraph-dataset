import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const equationTask = [Area.Equation, Scope.ExpressionOnBothSides, Ability.Formalization];

export const spec: ViewSpec = {
    viewId: 'equal-value-expression-writing',
    generalLabels: [Scope.ArabicNumerals, ...equationTask],
    compatibility: [requireTargetLabels('write-an-equation-with-two-composite-expressions', equationTask)]
};

export const EqualValueExpressionWritingViewSchema = {} as const;
export type EqualValueExpressionWritingViewConfig = ConfigFromSchema<typeof EqualValueExpressionWritingViewSchema>;
