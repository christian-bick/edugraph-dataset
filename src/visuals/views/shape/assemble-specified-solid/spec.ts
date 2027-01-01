import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const media = [
    [[Scope.GeometrySticks], 'sticks'],
    [[Scope.DigitalGeometryTool], 'digital']
] as const;
const choices = media.map(([labels]) => labels);
const mediumLabels = choices.flat();

export const spec: ViewSpec = {
    viewId: 'assemble-specified-solid',
    generalLabels: [Area.ShapeSynthesis, Ability.SpatialGeneration],
    compatibility: [
        requireTargetLabels('construct-the-dimensioned-solid', [Area.ShapeSynthesis, Scope.ThreeDimensional, Ability.SpatialGeneration]),
        {
            id: 'preserve-the-requested-solid-assembly-medium',
            dependencies: mediumLabels.flatMap(label => [{scope: 'target' as const, label}, {scope: 'view' as const, label}]),
            predicate: labels => mediumLabels.some(label => labels.exact('target', label) && labels.exact('view', label))
        }
    ]
};
export const AssembleSpecifiedSolidViewSchema = {
    medium: [mediumLabels, selectExactLabelSetMap(media), choices]
} as const;
export type AssembleSpecifiedSolidViewConfig = ConfigFromSchema<typeof AssembleSpecifiedSolidViewSchema>;
