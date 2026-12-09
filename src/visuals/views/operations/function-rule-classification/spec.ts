import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Ability.ConceptClassification];
export const spec: ViewSpec = {
    viewId: 'function-rule-classification',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('function-rule-classification-task', capabilities), {
        id: 'classify-a-numeric-or-set-correspondence',
        dependencies: [Area.NumericFunction, Area.FunctionCorrespondence].map(label => ({scope: 'target' as const, label})),
        predicate: context => context.has('target', Area.NumericFunction) || context.has('target', Area.FunctionCorrespondence)
    }]
};
export const FunctionRuleClassificationViewSchema = {} as const;
export type FunctionRuleClassificationViewConfig = ConfigFromSchema<typeof FunctionRuleClassificationViewSchema>;
