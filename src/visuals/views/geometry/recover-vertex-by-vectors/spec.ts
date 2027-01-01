import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ProcedureComposition, Ability.ProcedureExecution];
export const spec: ViewSpec = {viewId: 'recover-vertex-by-vectors', generalLabels: claims,
    compatibility: [requireTargetLabels('recover-a-vertex-from-edge-vectors', [Area.VectorComponents, Area.LinearCombination, ...claims])]};
export const RecoverVertexByVectorsViewSchema = {} as const;
export type RecoverVertexByVectorsViewConfig = ConfigFromSchema<typeof RecoverVertexByVectorsViewSchema>;
