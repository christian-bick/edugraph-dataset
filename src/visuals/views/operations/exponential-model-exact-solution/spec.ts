import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'exponential-model-exact-solution',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('exponential-model-exact-solution', [Area.Logarithm, Area.ExponentialExpressionDependence, Area.EquationSolving, Ability.ProcedureExecution])]
};
export const ExponentialModelExactSolutionViewSchema = {} as const;
export type ExponentialModelExactSolutionViewConfig = ConfigFromSchema<typeof ExponentialModelExactSolutionViewSchema>;
