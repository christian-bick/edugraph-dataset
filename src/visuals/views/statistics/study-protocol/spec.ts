import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const generalLabels = [Area.SamplingDesign, Ability.ProcedureComposition, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'study-protocol',
    generalLabels,
    compatibility: [requireTargetLabels('design-a-data-collection-protocol', [
        Area.StatisticalQuestion, Area.StatisticalVariable, ...generalLabels
    ])]
};
export const StudyProtocolViewSchema = {} as const;
export type StudyProtocolViewConfig = ConfigFromSchema<typeof StudyProtocolViewSchema>;
