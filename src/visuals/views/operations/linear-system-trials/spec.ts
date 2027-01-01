import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'linear-system-trials';
export const spec: ViewSpec = {
    viewId,
    generalLabels: [Scope.TabularAlgebraicRepresentation, Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels(viewId, [Area.LinearSystemSolutionSet, Area.SystemOfEquations, Area.SystemSolving,
            Area.NumericSubstitution, Area.RelationSatisfaction, Scope.TabularAlgebraicRepresentation, Ability.ProcedureExecution]),
        {id: 'exact-system-trial-pairs',
            dependencies: [{scope: 'generator', label: Area.NumericSubstitution}],
            predicate: context => context.exact('generator', Area.NumericSubstitution)}
    ]
};
export const LinearSystemTrialsViewSchema = {
    sheet: [[Scope.Spreadsheet], hasLabel(Scope.Spreadsheet)]
} as const;
export type LinearSystemTrialsViewConfig = ConfigFromSchema<typeof LinearSystemTrialsViewSchema>;
