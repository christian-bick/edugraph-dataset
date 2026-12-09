import {Ability, Area, Scope} from 'edugraph-ts';
import {rejectTargetLabels, requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'sequence-rule-writing',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.Formalization],
    compatibility: [requireTargetLabels('sequence-rule-writing', [Scope.SymbolicAlgebraicRepresentation, Ability.Formalization]),
        rejectTargetLabels('bare-sequence-rule', [Area.AlgebraicModeling, Area.FiniteGeometricSum])]
};
export const SequenceRuleWritingViewSchema = {} as const;
export type SequenceRuleWritingViewConfig = ConfigFromSchema<typeof SequenceRuleWritingViewSchema>;
