import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'finite-geometric-sum-application',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('finite-geometric-sum-application', [Area.FiniteGeometricSum, Ability.ProcedureExecution])]
};
export const FiniteGeometricSumApplicationViewSchema = {contextual: [[Ability.TextualReception], hasLabel(Ability.TextualReception)],
    verbal: [[Scope.VerbalAlgebraicRepresentation], hasLabel(Scope.VerbalAlgebraicRepresentation)]} as const;
export type FiniteGeometricSumApplicationViewConfig = ConfigFromSchema<typeof FiniteGeometricSumApplicationViewSchema>;
