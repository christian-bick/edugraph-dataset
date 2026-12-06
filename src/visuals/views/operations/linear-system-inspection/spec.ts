import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'linear-system-inspection',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.LogicalInference],
    compatibility: [
        requireTargetLabels('linear-system-inspection-task', [Area.SystemOfEquations, Area.LinearSystemSolutionSet]),
        {
            id: 'linear-system-inspection-profile',
            dependencies: [{scope: 'generator', label: Area.RelationSatisfaction}, {scope: 'generator', label: Area.SystemSubstitution}, {scope: 'generator', label: Area.SystemElimination}, {scope: 'generator', label: Area.NumericApproximation}, {scope: 'generator', label: Area.AlgebraicModeling}],
            predicate: labels => [Area.RelationSatisfaction, Area.SystemSubstitution, Area.SystemElimination, Area.NumericApproximation, Area.AlgebraicModeling].every(label => !labels.exact('generator', label))
        }
    ]
};
export const LinearSystemInspectionViewSchema = {} as const;
export type LinearSystemInspectionViewConfig = ConfigFromSchema<typeof LinearSystemInspectionViewSchema>;
