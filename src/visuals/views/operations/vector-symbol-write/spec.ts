import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'vector-symbol-write', generalLabels: [Ability.Formalization],
    compatibility: [requireTargetLabels('vector-symbol-write', [Area.VectorNotation, Ability.Formalization])]
};
export const VectorSymbolWriteViewSchema = {} as const;
export type VectorSymbolWriteViewConfig = ConfigFromSchema<typeof VectorSymbolWriteViewSchema>;
