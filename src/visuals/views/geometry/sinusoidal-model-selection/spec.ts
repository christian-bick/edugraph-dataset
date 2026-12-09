import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'sinusoidal-model-selection',
    generalLabels: [Ability.Formalization],
    compatibility: [requireTargetLabels('sinusoidal-model-selection', [
        Area.AlgebraicModeling, Area.OscillationParameters, Area.FunctionPeriodicity, Ability.Formalization
    ])]
};
export const SinusoidalModelSelectionViewSchema = {} as const;
export type SinusoidalModelSelectionViewConfig = ConfigFromSchema<typeof SinusoidalModelSelectionViewSchema>;
