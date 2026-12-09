import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'complex-plane-point-plot', generalLabels: [Ability.VisualArticulation],
    compatibility: [requireTargetLabels('complex-plane-point-plot', [Area.ComplexPlane, Scope.ComplexNumbers, Ability.VisualArticulation])]};
export const ComplexPlanePointPlotViewSchema = {} as const;
export type ComplexPlanePointPlotViewConfig = ConfigFromSchema<typeof ComplexPlanePointPlotViewSchema>;
