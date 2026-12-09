import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const labels = [Ability.SpatialInterpretation, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'polygon-symmetry-description',
    generalLabels: labels,
    compatibility: [requireTargetLabels('polygon-symmetry-description', labels)]
};
export const PolygonSymmetryDescriptionViewSchema = {} as const;
export type PolygonSymmetryDescriptionViewConfig = ConfigFromSchema<typeof PolygonSymmetryDescriptionViewSchema>;
