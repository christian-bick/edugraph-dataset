import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Ability.ConceptClassification];
export const spec: ViewSpec = {
    viewId: 'function-rule-classification',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('function-rule-classification-task', [Area.NumericFunction, ...capabilities])]
};
export const FunctionRuleClassificationViewSchema = {} as const;
export type FunctionRuleClassificationViewConfig = ConfigFromSchema<typeof FunctionRuleClassificationViewSchema>;
