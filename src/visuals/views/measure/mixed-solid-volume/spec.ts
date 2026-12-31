import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'mixed-solid-volume',
    generalLabels: [Area.VolumeCalculation, Scope.ArabicNumerals, Ability.ProcedureExecution, Ability.VisualDecomposition],
    compatibility: [
        requireTargetLabels('measure-assembled-solid-volume', [
            Area.VolumeCalculation, Area.Addition, Area.ShapeDecomposition, Ability.ProcedureExecution, Ability.VisualDecomposition
        ]),
        {
            id: 'target-joins-unlike-solids',
            dependencies: [Area.Pyramid, Area.RightCircularCylinder].map(label => ({scope: 'target' as const, label})),
            predicate: labels => labels.has('target', Area.Pyramid) || labels.has('target', Area.RightCircularCylinder)
        }
    ]
};

export const MixedSolidVolumeViewSchema = {} as const;
export type MixedSolidVolumeViewConfig = ConfigFromSchema<typeof MixedSolidVolumeViewSchema>;
