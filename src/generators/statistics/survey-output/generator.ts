import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type SurveyOutputProblem, type SurveyOutputRecord, type SurveyOutputTopic, surveyOutputTopics} from '../../../types/survey-output.ts';
import {type SurveyOutputGeneratorConfig, SurveyOutputGeneratorSchema, spec} from './spec.ts';

function choose<T>(values: readonly T[]): T {
    return values[Math.floor(random() * values.length)]!;
}

export class SurveyOutputGenerator implements ProblemGenerator<SurveyOutputProblem, SurveyOutputGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'statistics';
    readonly schema = SurveyOutputGeneratorSchema;
    readonly spec = spec;

    generate(_config: SurveyOutputGeneratorConfig): ProblemStub<SurveyOutputProblem> {
        const topic = choose(Object.keys(surveyOutputTopics) as SurveyOutputTopic[]);
        const groups = [0, 1] as const;
        const categories = [0, 1, 2] as const;
        const size = choose([10, 11, 12, 13, 14]);
        const values: Omit<SurveyOutputRecord, 'id'>[] = groups.flatMap(group => categories.map(category => ({group, category})));
        for (let index = values.length; index < size; index++) {
            values.push({group: groups[index % groups.length]!, category: choose(categories)});
        }
        for (let index = values.length - 1; index > 0; index--) {
            const swap = Math.floor(random() * (index + 1));
            [values[index], values[swap]] = [values[swap]!, values[index]!];
        }
        const records = values.map((value, index) => ({id: index + 1, ...value}));
        const minimumShare = choose([[1, 3], [1, 2], [2, 3]] as const);
        return {data: {kind: 'survey-output', topic, records,
            comparison: {group: choose(groups), category: choose(categories), minimumShare}}};
    }
}
