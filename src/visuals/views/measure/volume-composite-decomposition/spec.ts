import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'volume-composite-decomposition',
    generalLabels: [Ability.VisualDecomposition, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('identify-volume-component-prisms', [
        Area.VolumeCalculation, Area.ShapeDecomposition, Area.Addition, Ability.VisualDecomposition
    ])]
};

export const VolumeCompositeDecompositionViewSchema = {} as const;
export type VolumeCompositeDecompositionViewConfig = ConfigFromSchema<typeof VolumeCompositeDecompositionViewSchema>;
