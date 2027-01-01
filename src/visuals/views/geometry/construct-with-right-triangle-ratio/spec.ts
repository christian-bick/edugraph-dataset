import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.SpatialGeneration, Ability.VisualArticulation, Ability.ProcedureUnderstanding];
const tools = [[[Scope.Straightedge, Scope.Compass], 'paper'], [[Scope.DigitalGeometryTool], 'digital']] as const;
const choices = tools.map(([labels]) => labels);
export const spec: ViewSpec = {
    viewId: 'construct-with-right-triangle-ratio', generalLabels: claims,
    compatibility: [requireTargetLabels('construct-a-right-triangle-from-a-side-ratio', [Area.RightTriangle, ...claims])]
};
export const ConstructWithRightTriangleRatioViewSchema = {
    tool: [choices.flat(), selectExactLabelSetMap(tools), choices]
} as const;
export type ConstructWithRightTriangleRatioViewConfig = ConfigFromSchema<typeof ConstructWithRightTriangleRatioViewSchema>;
