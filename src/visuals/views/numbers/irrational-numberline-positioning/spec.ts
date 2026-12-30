import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'irrational-numberline-positioning',
    generalLabels: [Ability.VisualArticulation, Scope.Numberline, Scope.SingleFrameOfReference],
    compatibility: [requireTargetLabels('irrational-numberline-positioning', [Area.NumericApproximation, Scope.IrrationalNumbers, Ability.VisualArticulation])]
};

export const IrrationalNumberlinePositioningViewSchema = {} as const;
export type IrrationalNumberlinePositioningViewConfig = ConfigFromSchema<typeof IrrationalNumberlinePositioningViewSchema>;
