import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.CartesianCoordinateSystem, Scope.DigitalGraphingTool, Scope.GraphicalAlgebraicRepresentation,
    Ability.Formalization, Ability.ResultInterpretation];
export const spec: ViewSpec = {
    viewId: 'sine-model-workspace', generalLabels: claims,
    compatibility: [requireTargetLabels('sine-model-workspace-investigation', [Area.AlgebraicModeling, Area.FunctionPeriodicity, Area.OscillationParameters, Area.Sine, Scope.RadianScale, ...claims])]
};
export const SineModelWorkspaceViewSchema = {} as const;
export type SineModelWorkspaceViewConfig = ConfigFromSchema<typeof SineModelWorkspaceViewSchema>;
