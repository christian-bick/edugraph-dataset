import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ObservationRecordProblem} from '../../../types/problems.ts';
import {type ObservationRecordsGeneratorConfig, ObservationRecordsGeneratorSchema} from './spec.ts';

const studies = [
    {context: 'A class spun a color spinner several times.', variable: 'Color', values: ['Blue', 'Green', 'Orange', 'Purple']},
    {context: 'At each visit, a class recorded the first bird it saw at a feeder.', variable: 'Bird', values: ['Robin', 'Sparrow', 'Finch', 'Blackbird']},
    {context: 'Volunteers each named a preferred reading topic.', variable: 'Topic', values: ['Nature', 'Sports', 'Space', 'Music']}
] as const;

export class ObservationRecordsGenerator implements ProblemGenerator<ObservationRecordProblem, ObservationRecordsGeneratorConfig> {
    type = 'statistics' as const;
    schema = ObservationRecordsGeneratorSchema;

    generate(): ProblemStub<ObservationRecordProblem> {
        const {context, variable, values} = studies[Math.floor(random() * studies.length)]!;
        const repeat = Math.floor(random() * values.length);
        const observations = [...values, values[repeat]!, values[(repeat + 1) % values.length]!];
        for (let position = observations.length - 1; position > 0; position--) {
            const swap = Math.floor(random() * (position + 1));
            [observations[position], observations[swap]] = [observations[swap]!, observations[position]!];
        }
        return {data: {kind: 'observation-record', context, variable, observations}};
    }
}
