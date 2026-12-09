import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'sinusoidal-function-graphing',
    generalLabels: [
        Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.SymbolicAlgebraicRepresentation,
        Ability.VisualArticulation
    ],
    compatibility: [requireTargetLabels('sinusoidal-function-graphing', [Area.OscillationParameters, Area.FunctionPeriodicity, Ability.VisualArticulation])]
};
export const SinusoidalFunctionGraphingViewSchema = {technology: [[Scope.DigitalGraphingTool], hasLabel(Scope.DigitalGraphingTool)]} as const;
export type SinusoidalFunctionGraphingViewConfig = ConfigFromSchema<typeof SinusoidalFunctionGraphingViewSchema>;
