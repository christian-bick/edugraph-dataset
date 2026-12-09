import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {hasLabel} from '../../../../lib/resolvers.ts';

const claims = [Ability.SpatialGeneration, Ability.CorrectnessEvaluation, Ability.DeductiveReasoning];
export const spec: ViewSpec = {
    viewId: 'optimal-geometric-design',
    generalLabels: claims,
    compatibility: [requireTargetLabels('optimal-geometric-design', [Area.ConstraintSystem, Area.ConstrainedOptimization, ...claims])]
};
export const OptimalGeometricDesignViewSchema = {
    direct: [[Scope.DirectProof], hasLabel(Scope.DirectProof)],
    cases: [[Scope.ProofByCases], hasLabel(Scope.ProofByCases)]
} as const;
export type OptimalGeometricDesignViewConfig = ConfigFromSchema<typeof OptimalGeometricDesignViewSchema>;
