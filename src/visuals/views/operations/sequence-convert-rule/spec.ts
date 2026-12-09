import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'sequence-convert-rule',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('sequence-convert-rule', [Area.RecursiveSequence, Area.AlgebraicExpression, Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution])]
};
export const SequenceConvertRuleViewSchema = {} as const;
export type SequenceConvertRuleViewConfig = ConfigFromSchema<typeof SequenceConvertRuleViewSchema>;
