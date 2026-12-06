import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Scope.GraphicalAlgebraicRepresentation, Ability.VisualReception, Ability.Interpretation];
export const spec: ViewSpec = {
    viewId: 'function-graph-description',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('function-graph-description-task', [Area.NumericFunction, Area.FunctionMonotonicity, Area.FunctionSlope, ...capabilities])]
};
export const FunctionGraphDescriptionViewSchema = {} as const;
export type FunctionGraphDescriptionViewConfig = ConfigFromSchema<typeof FunctionGraphDescriptionViewSchema>;
