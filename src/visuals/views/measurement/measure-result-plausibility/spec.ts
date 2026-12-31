import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const taskAbilities = [Ability.TextualReception, Ability.PlausibilityEvaluation];
export const spec: ViewSpec = {
    viewId: 'measure-result-plausibility',
    generalLabels: [Scope.ArabicNumerals, ...taskAbilities],
    compatibility: [requireTargetLabels('measure-result-plausibility', [Area.NumericApproximation, Scope.ProvidedMeasurement, ...taskAbilities])]
};

export const MeasureResultPlausibilityViewSchema = {} as const;
export type MeasureResultPlausibilityViewConfig = ConfigFromSchema<typeof MeasureResultPlausibilityViewSchema>;
