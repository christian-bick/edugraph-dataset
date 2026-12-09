import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'coordinate-polygon-measurement', generalLabels: [Scope.CartesianCoordinateSystem, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('measure-polygon-from-coordinates', [Scope.CartesianCoordinateSystem, Ability.ProcedureExecution])]
};
export const CoordinatePolygonMeasurementViewSchema = {} as const;
export type CoordinatePolygonMeasurementViewConfig = ConfigFromSchema<typeof CoordinatePolygonMeasurementViewSchema>;
