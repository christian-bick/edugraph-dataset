import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'matrix-plane-area-interpret',
    generalLabels: [Ability.Interpretation],
    compatibility: [requireTargetLabels('matrix-plane-area-interpret', [Area.DeterminantScaling, Scope.TwoDimensional, Ability.Interpretation])]
};
export const MatrixPlaneAreaInterpretViewSchema = {} as const;
export type MatrixPlaneAreaInterpretViewConfig = ConfigFromSchema<typeof MatrixPlaneAreaInterpretViewSchema>;
