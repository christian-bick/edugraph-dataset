import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {pairedRepresentations} from '../paired-function-representations.ts';
export const spec: ViewSpec = {
    viewId: 'represented-function-family-comparison',
    generalLabels: [Ability.Interpretation],
    compatibility: [requireTargetLabels('compare-represented-function-families', [Ability.Interpretation])]
};
export const RepresentedFunctionFamilyComparisonViewSchema = {representations: pairedRepresentations} as const;
export type RepresentedFunctionFamilyComparisonViewConfig = ConfigFromSchema<
    typeof RepresentedFunctionFamilyComparisonViewSchema
>;
