import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const presentations = [
    [[Scope.CartesianCoordinateSystem, Scope.GraphicalAlgebraicRepresentation], 'graph'],
    [[Scope.TabularAlgebraicRepresentation], 'table'],
    [[], 'successive']
] as const;
export const spec: ViewSpec = {
    viewId: 'function-equality-approximation',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('approximate-function-equality', [Area.NumericFunction, Area.NumericApproximation, Ability.ProcedureExecution])]
};
export const FunctionEqualityApproximationViewSchema = {
    representation: [presentations.flatMap<string>(([labels]) => labels), selectExactLabelSetMap(presentations), [[]]]
} as const;
export type FunctionEqualityApproximationViewConfig = ConfigFromSchema<typeof FunctionEqualityApproximationViewSchema>;
