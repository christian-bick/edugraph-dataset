import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.LogicalInference, Scope.CartesianCoordinateSystem];
export const spec: ViewSpec = {
    viewId: 'unit-circle-angle-reduction',
    generalLabels: claims,
    compatibility: [requireTargetLabels('unit-circle-angle-reduction', [Area.TrigonometricIdentities, ...claims])]
};
export const UnitCircleAngleReductionViewSchema = {} as const;
export type UnitCircleAngleReductionViewConfig = ConfigFromSchema<typeof UnitCircleAngleReductionViewSchema>;
