import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.Interpretation];
export const spec: ViewSpec = {
    viewId: 'unit-circle-radian-interpretation',
    generalLabels: claims,
    compatibility: [requireTargetLabels('unit-circle-radian-interpretation', [Area.Arc, ...claims])]
};
export const UnitCircleRadianInterpretationViewSchema = {} as const;
export type UnitCircleRadianInterpretationViewConfig = ConfigFromSchema<typeof UnitCircleRadianInterpretationViewSchema>;
