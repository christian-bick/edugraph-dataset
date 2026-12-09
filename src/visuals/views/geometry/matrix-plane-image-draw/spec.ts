import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'matrix-plane-image-draw',
    generalLabels: [Scope.CartesianCoordinateSystem, Ability.VisualArticulation],
    compatibility: [requireTargetLabels('matrix-plane-image-draw', [Area.MatrixRepresentationOfLinearMap, Scope.TwoDimensional, Ability.VisualArticulation])]
};
export const MatrixPlaneImageDrawViewSchema = {} as const;
export type MatrixPlaneImageDrawViewConfig = ConfigFromSchema<typeof MatrixPlaneImageDrawViewSchema>;
