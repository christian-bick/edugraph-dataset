import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.InformationExtraction, Ability.ResultInterpretation];
export const spec: ViewSpec = {
    viewId: 'survey-output-interpretation',
    generalLabels: abilities,
    compatibility: [requireTargetLabels('survey-output-interpretation', [Area.StatisticalVariable, Area.FrequencyDistribution, ...abilities])]
};
const profiles = [[[Scope.DataTable, Scope.Spreadsheet], 'sheet'], [[Scope.BarGraph, Scope.StatisticalTool], 'chart']] as const;
const labelSets = profiles.map(([labels]) => labels);
export const SurveyOutputInterpretationViewSchema = {
    output: [[...new Set(labelSets.flat())], selectExactLabelSetMap(profiles), labelSets]
} as const;
export type SurveyOutputInterpretationViewConfig = ConfigFromSchema<typeof SurveyOutputInterpretationViewSchema>;
