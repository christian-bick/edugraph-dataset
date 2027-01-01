import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation, Scope.SymbolicAlgebraicRepresentation,
    Ability.Formalization, Ability.ProcedureExecution, Ability.VisualReception];
export const spec: ViewSpec = {viewId: 'x-axis-revolution-volume', generalLabels: claims,
    compatibility: [requireTargetLabels('volume-from-x-axis-revolution', [Area.DefiniteIntegral, Area.DiskWasherIntegration, Area.SolidOfRevolution, ...claims])]};
export const XAxisRevolutionVolumeViewSchema = {} as const;
export type XAxisRevolutionVolumeViewConfig = ConfigFromSchema<typeof XAxisRevolutionVolumeViewSchema>;
