import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'interpret-dot-product', generalLabels: [Ability.Interpretation],
    compatibility: [requireTargetLabels('classify-by-dot-product', [Area.DotProduct, Area.VectorMagnitude, Ability.Interpretation])]};
export const InterpretDotProductViewSchema = {} as const;
export type InterpretDotProductViewConfig = ConfigFromSchema<typeof InterpretDotProductViewSchema>;
