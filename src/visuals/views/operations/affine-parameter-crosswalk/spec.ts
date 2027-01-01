import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'affine-parameter-crosswalk';
const representations = [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation,
    Scope.SymbolicAlgebraicRepresentation, Scope.TabularAlgebraicRepresentation];
export const spec: ViewSpec = {
    viewId,
    generalLabels: [...representations, Ability.Interpretation, Ability.VisualReception],
    compatibility: [requireTargetLabels(viewId, [Area.AffineExpressionDependence, Area.AverageRateOfChange,
        Area.ConstantTerm, ...representations, Ability.Interpretation, Ability.VisualReception])]
};
export const AffineParameterCrosswalkViewSchema = {} as const;
export type AffineParameterCrosswalkViewConfig = ConfigFromSchema<typeof AffineParameterCrosswalkViewSchema>;
