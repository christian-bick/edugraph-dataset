import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'variable-rate-rule';
const presentation = [Scope.SymbolicAlgebraicRepresentation, Ability.Formalization, Ability.TextualReception];
export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.DerivativeFunction, Area.Differentiation, ...presentation])]
};
export const VariableRateRuleViewSchema = {} as const;
export type VariableRateRuleViewConfig = ConfigFromSchema<typeof VariableRateRuleViewSchema>;
