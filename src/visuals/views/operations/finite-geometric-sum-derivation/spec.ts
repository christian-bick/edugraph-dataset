import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'finite-geometric-sum-derivation',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.LogicalInference, Ability.Formalization],
    compatibility: [requireTargetLabels('finite-geometric-sum-derivation', [Area.FiniteGeometricSum, Ability.LogicalInference, Ability.Formalization])]
};
export const FiniteGeometricSumDerivationViewSchema = {} as const;
export type FiniteGeometricSumDerivationViewConfig = ConfigFromSchema<typeof FiniteGeometricSumDerivationViewSchema>;
