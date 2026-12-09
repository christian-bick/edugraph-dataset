import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'mixed-system-algebraic-solve', generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('mixed-system-algebraic-solve', [Area.SystemSolving, Area.AffineExpressionDependence, Area.QuadraticExpressionDependence, Ability.ProcedureExecution])]
};
export const MixedSystemAlgebraicSolveViewSchema = {} as const;
export type MixedSystemAlgebraicSolveViewConfig = ConfigFromSchema<typeof MixedSystemAlgebraicSolveViewSchema>;
