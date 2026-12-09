import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'complex-plane-operation-construction', generalLabels: [Ability.VisualArticulation],
    compatibility: [requireTargetLabels('complex-plane-operation-construction', [Area.ComplexPlane, Area.ComplexArithmeticGeometry, Scope.ComplexNumbers, Ability.VisualArticulation])]};
export const ComplexPlaneOperationConstructionViewSchema = {} as const;
export type ComplexPlaneOperationConstructionViewConfig = ConfigFromSchema<typeof ComplexPlaneOperationConstructionViewSchema>;
