import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SurveyPlanningProblem} from '../../../types/problems.ts';
import {type SurveyPlanningTopic, surveyResponseOptions} from '../../../types/survey-planning.ts';
import {type SurveyPlanningGeneratorConfig, SurveyPlanningGeneratorSchema} from './spec.ts';

const topics = Object.keys(surveyResponseOptions) as SurveyPlanningTopic[];
const classSizes = [18, 24, 30] as const;

export class SurveyPlanningGenerator implements ProblemGenerator<SurveyPlanningProblem, SurveyPlanningGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = SurveyPlanningGeneratorSchema;

    generate(config: SurveyPlanningGeneratorConfig): ProblemStub<SurveyPlanningProblem> {
        validateConfigFields('survey-planning', config, []);
        const topic = topics[Math.floor(random() * topics.length)]!;
        const studentsPerClass = classSizes[Math.floor(random() * classSizes.length)]!;
        return {data: {
            kind: 'survey-planning',
            topic,
            studentsPerClass,
            samplePerClass: studentsPerClass / 6,
            responseOptions: [...surveyResponseOptions[topic], 'None of these']
        }};
    }
}
