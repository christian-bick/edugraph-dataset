import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'vector-subtraction-inverse-explain',
    generalLabels: [Ability.ProcedureUnderstanding],
    compatibility: [requireTargetLabels('vector-subtraction-inverse-explain', [Area.GeometricVectorCombination, Ability.ProcedureUnderstanding, Area.InverseElement])]
};
export const VectorSubtractionInverseExplainViewSchema = {} as const;
export type VectorSubtractionInverseExplainViewConfig = ConfigFromSchema<typeof VectorSubtractionInverseExplainViewSchema>;
