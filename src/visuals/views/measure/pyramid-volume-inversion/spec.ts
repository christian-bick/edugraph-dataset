import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ProcedureInversion];
export const spec: ViewSpec = {
    viewId: 'pyramid-volume-inversion',
    generalLabels: claims,
    compatibility: [requireTargetLabels('pyramid-volume-inversion', [Area.Pyramid, Area.VolumeCalculation, ...claims])]
};
export const PyramidVolumeInversionViewSchema = {} as const;
export type PyramidVolumeInversionViewConfig = ConfigFromSchema<typeof PyramidVolumeInversionViewSchema>;
