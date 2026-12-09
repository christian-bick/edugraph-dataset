import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'right-triangle-ratio-definition',
    generalLabels: [Ability.TextualArticulation],
    compatibility: [requireTargetLabels('right-triangle-ratio-definition', [Area.AcuteAngle, Area.RightTriangle, Ability.TextualArticulation])]
};
export const RightTriangleRatioDefinitionViewSchema = {} as const;
export type RightTriangleRatioDefinitionViewConfig = ConfigFromSchema<typeof RightTriangleRatioDefinitionViewSchema>;
