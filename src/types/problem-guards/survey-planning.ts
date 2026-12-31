import {type SurveyPlanningProblem, surveyResponseOptions} from '../survey-planning.ts';

export function isSurveyPlanningProblem(value: unknown): value is SurveyPlanningProblem {
    if (!value || typeof value !== 'object') return false;
    const data = value as Partial<SurveyPlanningProblem>;
    const {topic, studentsPerClass, samplePerClass, responseOptions} = data;
    if (data.kind !== 'survey-planning' || typeof topic !== 'string' || !Object.hasOwn(surveyResponseOptions, topic)
        || typeof studentsPerClass !== 'number' || !Number.isSafeInteger(studentsPerClass)
        || typeof samplePerClass !== 'number' || !Number.isSafeInteger(samplePerClass)
        || samplePerClass < 2 || samplePerClass >= studentsPerClass
        || !Array.isArray(responseOptions) || responseOptions.length !== 4) return false;
    return surveyResponseOptions[topic].every((option, index) => option === responseOptions[index])
        && responseOptions[3] === 'None of these';
}
