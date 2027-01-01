import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Scope.Spreadsheet, Scope.TabularAlgebraicRepresentation, Ability.Interpretation,
    Ability.ProcedureExecution, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'function-change-sheet', generalLabels: claims,
    compatibility: [requireTargetLabels('compare-consecutive-quadratic-rates-with-a-sheet', [
        Area.AverageRateOfChange, Area.NumericFunction, Area.QuadraticExpressionDependence, ...claims
    ]), {
        id: 'provided-quadratic-rate-context',
        dependencies: [{scope: 'generator', label: Area.QuadraticExpressionDependence}],
        predicate: labels => labels.exact('generator', Area.QuadraticExpressionDependence)
    }]
};
export const FunctionChangeSheetViewSchema = {} as const;
export type FunctionChangeSheetViewConfig = ConfigFromSchema<typeof FunctionChangeSheetViewSchema>;
