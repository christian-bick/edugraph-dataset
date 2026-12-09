import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
const claims = [Ability.SpatialGeneration, Ability.CorrectnessEvaluation];
export const spec: ViewSpec = {
    viewId: 'feasible-geometric-design',
    generalLabels: claims,
    compatibility: [requireTargetLabels('feasible-geometric-design', [Area.ConstraintSystem, Area.RelationSatisfaction, ...claims])]
};
export const FeasibleGeometricDesignViewSchema = {} as const;
export type FeasibleGeometricDesignViewConfig = ConfigFromSchema<typeof FeasibleGeometricDesignViewSchema>;
