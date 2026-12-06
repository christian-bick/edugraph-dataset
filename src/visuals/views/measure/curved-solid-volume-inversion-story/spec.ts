import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {curvedSolidFormulaEvidence} from '../curved-solid-volume-policy.ts';

export const spec: ViewSpec = {
    viewId: 'curved-solid-volume-inversion-story',
    generalLabels: [Ability.ProcedureInversion, Ability.TextualReception],
    compatibility: [
        requireTargetLabels('curved-solid-volume-inversion-story-request', [Area.VolumeCalculation, Ability.ProcedureInversion, Ability.TextualReception]),
        curvedSolidFormulaEvidence
    ]
};
export const CurvedSolidVolumeInversionStoryViewSchema = {} as const;
export type CurvedSolidVolumeInversionStoryViewConfig = ConfigFromSchema<typeof CurvedSolidVolumeInversionStoryViewSchema>;
