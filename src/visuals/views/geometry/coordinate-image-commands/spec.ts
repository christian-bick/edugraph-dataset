import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {coordinateTriangleEvidence} from '../coordinate-image-policy.ts';

const motions = [Area.Rotation, Area.Reflection, Area.Translation, Area.Dilation];
const claims = [Area.ShapePlotting, Scope.CartesianCoordinateSystem, Scope.DigitalGeometryTool,
    Ability.VisualArticulation, Ability.ProcedureComposition];

export const spec: ViewSpec = {
    viewId: 'coordinate-image-commands',
    generalLabels: claims,
    compatibility: [requireTargetLabels('record-a-digital-coordinate-image', claims), coordinateTriangleEvidence, {
        id: 'apply-one-specified-coordinate-motion',
        dependencies: motions.map(label => ({scope: 'target' as const, label})),
        predicate: labels => motions.filter(label => labels.exact('target', label)).length === 1
    }]
};

export const CoordinateImageCommandsViewSchema = {} as const;
export type CoordinateImageCommandsViewConfig = ConfigFromSchema<typeof CoordinateImageCommandsViewSchema>;
