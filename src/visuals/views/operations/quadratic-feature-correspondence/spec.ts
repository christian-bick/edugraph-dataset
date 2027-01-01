import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.SymbolicAlgebraicRepresentation,
    Scope.TabularAlgebraicRepresentation, Ability.Interpretation, Ability.VisualReception];
export const spec: ViewSpec = {
    viewId: 'quadratic-feature-correspondence',
    generalLabels: claims,
    compatibility: [requireTargetLabels('quadratic-feature-correspondence', [Area.NumericFunction, Area.QuadraticExpressionDependence, ...claims])]
};
export const QuadraticFeatureCorrespondenceViewSchema = {} as const;
export type QuadraticFeatureCorrespondenceViewConfig = ConfigFromSchema<typeof QuadraticFeatureCorrespondenceViewSchema>;
