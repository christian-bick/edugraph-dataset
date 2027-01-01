import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'verify-edge-relations', generalLabels: [Ability.DeductiveReasoning],
    compatibility: [requireTargetLabels('test-a-figure-edge-relation', [Area.VectorComponents, Ability.DeductiveReasoning]),
        {id: 'requested-edge-relation', dependencies: [Area.ParallelismRelation, Area.PerpendicularityRelation].map(label => ({scope: 'target' as const, label})),
            predicate: labels => labels.exact('target', Area.ParallelismRelation) || labels.exact('target', Area.PerpendicularityRelation)}]};
export const VerifyEdgeRelationsViewSchema = {} as const;
export type VerifyEdgeRelationsViewConfig = ConfigFromSchema<typeof VerifyEdgeRelationsViewSchema>;
