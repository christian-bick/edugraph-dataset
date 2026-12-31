import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'compare-cube-volumes',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('compare-cube-volumes', [Area.MeasuringVolume, Area.Numeration, Scope.CubeScale, Ability.ProcedureExecution]),
        {
            id: 'compare-volumes-original-relation',
            dependencies: [Area.NumericEquality, Area.NumericInequality].map(label => ({scope: 'target' as const, label})),
            predicate: labels => labels.has('target', Area.NumericEquality) || labels.has('target', Area.NumericInequality)
        }
    ]
};

export const CompareCubeVolumesViewSchema = {} as const;
export type CompareCubeVolumesViewConfig = ConfigFromSchema<typeof CompareCubeVolumesViewSchema>;
