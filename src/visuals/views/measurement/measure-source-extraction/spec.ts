import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.InformationExtraction, Ability.RelevanceEvaluation];
export const spec: ViewSpec = {
    viewId: 'measure-source-extraction',
    generalLabels: abilities,
    compatibility: [requireTargetLabels('select-relevant-recorded-measurements', [Scope.ProvidedMeasurement, ...abilities])]
};

export const MeasureSourceExtractionViewSchema = {} as const;
export type MeasureSourceExtractionViewConfig = ConfigFromSchema<typeof MeasureSourceExtractionViewSchema>;
