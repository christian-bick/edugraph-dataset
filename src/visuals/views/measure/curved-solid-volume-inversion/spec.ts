import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {curvedSolidFormulaEvidence} from '../curved-solid-volume-policy.ts';

export const spec: ViewSpec = {
    viewId: 'curved-solid-volume-inversion',
    generalLabels: [Ability.ProcedureInversion],
    compatibility: [
        requireTargetLabels('curved-solid-volume-inversion-request', [Area.VolumeCalculation, Ability.ProcedureInversion]),
        curvedSolidFormulaEvidence
    ]
};
export const CurvedSolidVolumeInversionViewSchema = {} as const;
export type CurvedSolidVolumeInversionViewConfig = ConfigFromSchema<typeof CurvedSolidVolumeInversionViewSchema>;
