import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.DeductiveReasoning, Scope.CartesianCoordinateSystem];
export const spec: ViewSpec = {
    viewId: 'unit-circle-property-explanation',
    generalLabels: claims,
    compatibility: [requireTargetLabels('unit-circle-property-explanation', [Area.Circle, ...claims])]
};
export const UnitCirclePropertyExplanationViewSchema = {} as const;
export type UnitCirclePropertyExplanationViewConfig = ConfigFromSchema<typeof UnitCirclePropertyExplanationViewSchema>;
