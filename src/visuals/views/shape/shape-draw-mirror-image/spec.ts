import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.SpatialGeneration, Ability.VisualArticulation];
export const spec: ViewSpec = {
    viewId: 'shape-draw-mirror-image',
    generalLabels: [Scope.VisualGeometry, ...abilities],
    compatibility: [
        requireTargetLabels('draw-a-mirror-image', [Area.Reflection, Scope.VisualGeometry, ...abilities]),
        {id: 'select-the-reflection-witness', dependencies: [{scope: 'generator', label: Area.Reflection}],
            predicate: context => context.exact('generator', Area.Reflection)}
    ]
};
export const ShapeDrawMirrorImageViewSchema = {} as const;
export type ShapeDrawMirrorImageViewConfig = ConfigFromSchema<typeof ShapeDrawMirrorImageViewSchema>;
