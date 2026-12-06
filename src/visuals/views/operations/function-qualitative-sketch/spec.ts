import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Scope.VerbalAlgebraicRepresentation, Scope.GraphicalAlgebraicRepresentation, Ability.TextualReception, Ability.VisualArticulation];
export const spec: ViewSpec = {
    viewId: 'function-qualitative-sketch',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('function-qualitative-sketch-task', [Area.NumericFunction, Area.FunctionMonotonicity, Area.FunctionSlope, ...capabilities])]
};
export const FunctionQualitativeSketchViewSchema = {} as const;
export type FunctionQualitativeSketchViewConfig = ConfigFromSchema<typeof FunctionQualitativeSketchViewSchema>;
