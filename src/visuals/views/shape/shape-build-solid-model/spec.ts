import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const media = [
    [[Scope.GeometricNet], 'shell'],
    [[Scope.GeometrySticks], 'frame'],
    [[Scope.PhysicalGeometry], 'physical-cubes'],
    [[Scope.DigitalGeometryTool], 'virtual-cubes']
] as const;
const mediaLabels = media.map(([[label]]) => label);
const cubeMedia = [Scope.PhysicalGeometry, Scope.DigitalGeometryTool];

export const spec: ViewSpec = {
    viewId: 'shape-build-solid-model',
    generalLabels: [Ability.SpatialGeneration],
    compatibility: [
        requireTargetLabels('build-the-solid-model', [Area.ShapeSynthesis, Scope.ThreeDimensional, Ability.SpatialGeneration]),
        {
            id: 'keep-given-parts-construction-scoped-to-boxes-and-cubes',
            dependencies: [{scope: 'target', label: Area.Prism}],
            predicate: labels => !labels.exact('target', Area.Prism)
        },
        {
            id: 'solid-model-parts-and-medium',
            dependencies: [
                {scope: 'generator', label: Area.Cube},
                ...mediaLabels.flatMap(label => [{scope: 'target' as const, label}, {scope: 'view' as const, label}])
            ],
            predicate: labels => {
                const requestedMedium = mediaLabels.some(label => labels.exact('target', label) && labels.exact('view', label));
                const usesCubes = cubeMedia.some(label => labels.exact('view', label));
                return requestedMedium && usesCubes === labels.exact('generator', Area.Cube);
            }
        }
    ]
};

export const ShapeBuildSolidModelViewSchema = {
    medium: [mediaLabels, selectExactLabelSetMap(media), media.map(([labels]) => labels)]
} as const;
export type ShapeBuildSolidModelViewConfig = ConfigFromSchema<typeof ShapeBuildSolidModelViewSchema>;
