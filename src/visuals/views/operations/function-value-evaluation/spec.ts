import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-value-evaluation',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('function-value-evaluation', [
        Area.NumericFunction, Area.FunctionNotation, Area.FunctionDomain, Ability.ProcedureExecution
    ])]
};
const options = [
    [[Scope.SymbolicAlgebraicRepresentation], 'formula'],
    [[Scope.TabularAlgebraicRepresentation], 'table'],
    [[Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem], 'graph']
] as const;
const labelSets = options.map(([labels]) => labels);
export const FunctionValueEvaluationViewSchema = {
    presentation: [[...new Set(labelSets.flat())], selectExactLabelSetMap(options), labelSets]
} as const;
export type FunctionValueEvaluationViewConfig = ConfigFromSchema<typeof FunctionValueEvaluationViewSchema>;
