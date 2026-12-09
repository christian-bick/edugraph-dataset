import {Ability, Area} from 'edugraph-ts';
import {random} from '../../../../lib/random.ts';
import {ontologyNeutral} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'matrix-invertibility-infer';
export const spec: ViewSpec = {
    viewId, generalLabels: [Ability.LogicalInference],
    compatibility: [requireTargetLabels(viewId, [Area.MatrixDeterminant, Area.MatrixInverse, Ability.LogicalInference])]
};
const selectPremise = () => random() < 0.5 ? 'determinant' as const : 'invertibility' as const;
export const MatrixInvertibilityInferViewSchema = {premise: ontologyNeutral(selectPremise)} as const;
export type MatrixInvertibilityInferViewConfig = ConfigFromSchema<typeof MatrixInvertibilityInferViewSchema>;
