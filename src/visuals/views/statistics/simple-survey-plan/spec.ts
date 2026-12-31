import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.ProcedureComposition, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'simple-survey-plan',
    generalLabels: abilities,
    compatibility: [requireTargetLabels('write-a-sample-survey-plan', [
        Area.StatisticalQuestion, Area.SampleSurvey, Area.StatisticalVariable, ...abilities
    ])]
};

export const SimpleSurveyPlanViewSchema = {} as const;
export type SimpleSurveyPlanViewConfig = ConfigFromSchema<typeof SimpleSurveyPlanViewSchema>;
