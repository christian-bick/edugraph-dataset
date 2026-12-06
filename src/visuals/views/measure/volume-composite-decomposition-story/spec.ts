import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'volume-composite-decomposition-story',
    generalLabels: [Ability.VisualDecomposition, Ability.ProcedureExecution, Ability.TextualReception],
    compatibility: [requireTargetLabels('identify-volume-component-prisms', [
        Area.VolumeCalculation, Area.ShapeDecomposition, Area.Addition, Ability.VisualDecomposition, Ability.TextualReception
    ])]
};

export const VolumeCompositeDecompositionStoryViewSchema = {} as const;
export type VolumeCompositeDecompositionStoryViewConfig = ConfigFromSchema<typeof VolumeCompositeDecompositionStoryViewSchema>;
