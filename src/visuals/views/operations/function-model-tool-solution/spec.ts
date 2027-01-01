import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.CartesianCoordinateSystem, Scope.DigitalGraphingTool, Scope.GraphicalAlgebraicRepresentation,
    Ability.Formalization, Ability.ResultInterpretation, Ability.TextualReception];
export const spec: ViewSpec = {
    viewId: 'function-model-tool-solution', generalLabels: claims,
    compatibility: [requireTargetLabels('function-model-tool-solution-investigation', [Area.AlgebraicModeling, Area.NumericFunction, ...claims])]
};
export const FunctionModelToolSolutionViewSchema = {} as const;
export type FunctionModelToolSolutionViewConfig = ConfigFromSchema<typeof FunctionModelToolSolutionViewSchema>;
