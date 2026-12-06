import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const capabilities = [Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem, Ability.Interpretation, Ability.VisualReception];
export const spec: ViewSpec = {
    viewId: 'function-graph-correspondence',
    generalLabels: capabilities,
    compatibility: [requireTargetLabels('function-graph-correspondence-task', [Area.NumericFunction, Area.OrderedCoordinatePair, ...capabilities])]
};
export const FunctionGraphCorrespondenceViewSchema = {} as const;
export type FunctionGraphCorrespondenceViewConfig = ConfigFromSchema<typeof FunctionGraphCorrespondenceViewSchema>;
