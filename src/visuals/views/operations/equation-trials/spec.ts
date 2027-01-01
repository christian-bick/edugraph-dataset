import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const families = [Area.AffineExpressionDependence, Area.QuadraticExpressionDependence];

export const spec: ViewSpec = {
    viewId: 'equation-trials',
    generalLabels: [Scope.TabularAlgebraicRepresentation, Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('solve-equations-by-tabulated-trials', [
            Area.EquationSolving, Area.NumericSubstitution,
            Scope.TabularAlgebraicRepresentation, Ability.ProcedureExecution
        ]),
        {
            id: 'tabulate-exact-ordered-equation-trials',
            dependencies: [{scope: 'generator', label: Area.NumericSubstitution},
                ...families.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}])],
            predicate: labels => labels.exact('generator', Area.NumericSubstitution)
                && families.some(label => labels.has('target', label) && labels.exact('generator', label))
        }
    ]
};
export const EquationTrialsViewSchema = {
    spreadsheet: [[Scope.Spreadsheet], hasLabel(Scope.Spreadsheet)]
} as const;
export type EquationTrialsViewConfig = ConfigFromSchema<typeof EquationTrialsViewSchema>;
