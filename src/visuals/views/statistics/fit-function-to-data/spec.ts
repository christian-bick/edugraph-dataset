import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const must = [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution];
export const spec: ViewSpec = {viewId: 'fit-function-to-data', generalLabels: must,
    compatibility: [requireTargetLabels('estimate-model-parameters', [Area.ParameterEstimation, ...must]), {
        id: 'preserve-fit-representation', dependencies: [{scope: 'target', label: Scope.ScatterPlot}, {scope: 'view', label: Scope.ScatterPlot}],
        predicate: context => context.exact('target', Scope.ScatterPlot) === context.exact('view', Scope.ScatterPlot)
    }]};
export const FitFunctionToDataViewSchema = {scatter: [[Scope.ScatterPlot], hasLabel(Scope.ScatterPlot)]} as const;
export type FitFunctionToDataViewConfig = ConfigFromSchema<typeof FitFunctionToDataViewSchema>;
