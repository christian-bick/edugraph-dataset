import {Ability} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'display-scale-interpretation',
    generalLabels: [Ability.Interpretation],
    compatibility: [requireTargetLabels('display-calibration-interpretation', [Ability.Interpretation])]
};

export const DisplayScaleInterpretationViewSchema = {} as const;
export type DisplayScaleInterpretationViewConfig = ConfigFromSchema<typeof DisplayScaleInterpretationViewSchema>;
