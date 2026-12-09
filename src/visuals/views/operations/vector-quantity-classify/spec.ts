import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'vector-quantity-classify', generalLabels: [Ability.ConceptClassification],
    compatibility: [requireTargetLabels('vector-quantity-classify', [Area.Vector, Ability.ConceptClassification])]
};
export const VectorQuantityClassifyViewSchema = {} as const;
export type VectorQuantityClassifyViewConfig = ConfigFromSchema<typeof VectorQuantityClassifyViewSchema>;
