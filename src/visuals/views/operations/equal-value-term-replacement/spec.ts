import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const replacementAbilities = [Ability.ProcedureExecution, Ability.ProcedureUnderstanding];

export const spec: ViewSpec = {
    viewId: 'equal-value-term-replacement',
    generalLabels: [Scope.ArabicNumerals, ...replacementAbilities],
    compatibility: [requireTargetLabels('replace-an-expression-with-an-equal-value', replacementAbilities)]
};

export const EqualValueTermReplacementViewSchema = {} as const;
export type EqualValueTermReplacementViewConfig = ConfigFromSchema<typeof EqualValueTermReplacementViewSchema>;
