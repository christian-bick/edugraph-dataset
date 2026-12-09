import {Ability, Scope} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'inequality-solution-region-graph',
    generalLabels: [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Ability.VisualArticulation]
};
export const InequalitySolutionRegionGraphViewSchema = {} as const;
export type InequalitySolutionRegionGraphViewConfig = ConfigFromSchema<typeof InequalitySolutionRegionGraphViewSchema>;
