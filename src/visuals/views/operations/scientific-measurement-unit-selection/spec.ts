import {Ability, Scope} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'scientific-measurement-unit-selection',
    generalLabels: [Scope.ScientificExponentNotation, Scope.Base10, Ability.Interpretation, Ability.Formalization]
};
export const ScientificMeasurementUnitSelectionViewSchema = {} as const;
export type ScientificMeasurementUnitSelectionViewConfig = ConfigFromSchema<typeof ScientificMeasurementUnitSelectionViewSchema>;
