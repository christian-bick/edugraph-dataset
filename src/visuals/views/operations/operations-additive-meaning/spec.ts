import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const interpretation = [Ability.Interpretation, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'operations-additive-meaning',
    generalLabels: [Scope.PhysicalNumbers, Scope.ArabicNumerals, ...interpretation],
    compatibility: [requireTargetLabels('explain-the-quantities-in-the-modeled-change', interpretation)]
};

export const OperationsAdditiveMeaningViewSchema = {} as const;
export type OperationsAdditiveMeaningViewConfig = ConfigFromSchema<typeof OperationsAdditiveMeaningViewSchema>;
