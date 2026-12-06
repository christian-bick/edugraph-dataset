import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {pairedRepresentations} from '../paired-function-representations.ts';

const capabilities = [Ability.Interpretation];
export const spec: ViewSpec = {
    viewId: 'function-property-comparison',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('function-property-comparison-task', [Area.NumericFunction, ...capabilities])]
};
export const FunctionPropertyComparisonViewSchema = {representations: pairedRepresentations} as const;
export type FunctionPropertyComparisonViewConfig = ConfigFromSchema<typeof FunctionPropertyComparisonViewSchema>;
