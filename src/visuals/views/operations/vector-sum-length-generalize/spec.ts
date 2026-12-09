import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'vector-sum-length-generalize',
    generalLabels: [Ability.ConceptGeneralization],
    compatibility: [requireTargetLabels('vector-sum-length-generalize', [Area.GeometricVectorCombination, Ability.ConceptGeneralization, Area.VectorMagnitude])]
};
export const VectorSumLengthGeneralizeViewSchema = {} as const;
export type VectorSumLengthGeneralizeViewConfig = ConfigFromSchema<typeof VectorSumLengthGeneralizeViewSchema>;
