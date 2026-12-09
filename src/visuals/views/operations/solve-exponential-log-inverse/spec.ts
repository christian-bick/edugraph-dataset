import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'solve-exponential-log-inverse',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('solve-exponential-log-inverse', [Area.Logarithm, Area.Exponentiation, Area.EquationSolving, Ability.ProcedureExecution])]
};
export const SolveExponentialLogInverseViewSchema = {} as const;
export type SolveExponentialLogInverseViewConfig = ConfigFromSchema<typeof SolveExponentialLogInverseViewSchema>;
