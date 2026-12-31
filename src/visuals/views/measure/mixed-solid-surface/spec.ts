import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'mixed-solid-surface',
    generalLabels: [Area.SurfaceAreaCalculation, Scope.ArabicNumerals, Ability.ProcedureExecution, Ability.VisualDecomposition],
    compatibility: [
        requireTargetLabels('measure-assembled-solid-surface', [
            Area.SurfaceAreaCalculation, Area.Addition, Area.ShapeDecomposition, Ability.ProcedureExecution, Ability.VisualDecomposition
        ]),
        {
            id: 'target-joins-unlike-solids',
            dependencies: [Area.Pyramid, Area.RightCircularCylinder].map(label => ({scope: 'target' as const, label})),
            predicate: labels => labels.has('target', Area.Pyramid) || labels.has('target', Area.RightCircularCylinder)
        }
    ]
};

export const MixedSolidSurfaceViewSchema = {} as const;
export type MixedSolidSurfaceViewConfig = ConfigFromSchema<typeof MixedSolidSurfaceViewSchema>;
