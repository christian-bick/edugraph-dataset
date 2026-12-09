import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ProcedureInversion, Ability.TextualReception];
export const spec: ViewSpec = {
    viewId: 'pyramid-volume-inversion-story',
    generalLabels: claims,
    compatibility: [requireTargetLabels('pyramid-volume-inversion-story', [Area.Pyramid, Area.VolumeCalculation, ...claims])]
};
export const PyramidVolumeInversionStoryViewSchema = {} as const;
export type PyramidVolumeInversionStoryViewConfig = ConfigFromSchema<typeof PyramidVolumeInversionStoryViewSchema>;
