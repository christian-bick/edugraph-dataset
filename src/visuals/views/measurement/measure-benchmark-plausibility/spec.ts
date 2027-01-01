import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'measure-benchmark-plausibility', generalLabels: [Scope.ArabicNumerals, Scope.Base10, Ability.PlausibilityEvaluation],
    compatibility: [requireTargetLabels('check-a-measure-against-a-familiar-reference', [Area.Estimation, Ability.PlausibilityEvaluation])]};
export const MeasureBenchmarkPlausibilityViewSchema = {} as const;
export type MeasureBenchmarkPlausibilityViewConfig = ConfigFromSchema<typeof MeasureBenchmarkPlausibilityViewSchema>;
