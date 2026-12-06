import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {curvedSolidFormulaEvidence} from '../curved-solid-volume-policy.ts';

export const spec: ViewSpec = {
    viewId: 'curved-solid-volume-formula-recall',
    generalLabels: [Ability.Formalization],
    compatibility: [
        requireTargetLabels('curved-solid-volume-formula-recall-request', [Area.VolumeCalculation, Ability.Formalization]),
        curvedSolidFormulaEvidence
    ]
};
export const CurvedSolidVolumeFormulaRecallViewSchema = {} as const;
export type CurvedSolidVolumeFormulaRecallViewConfig = ConfigFromSchema<typeof CurvedSolidVolumeFormulaRecallViewSchema>;
