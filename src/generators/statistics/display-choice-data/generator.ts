import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {DisplayChoiceProblem} from '../../../types/statistical-display-decisions.ts';
import {DisplayChoiceDataGeneratorSchema} from './spec.ts';

const cases: readonly (Omit<DisplayChoiceProblem, 'kind' | 'rows'> & {labels: readonly string[]; counts: readonly number[]})[] = [
    {topic: 'Travel choices at a school', labelHeading: 'Travel mode', valueHeading: 'Students',
        labels: ['Bus', 'Walk', 'Bike', 'Car'], counts: [28, 20, 12, 8],
        goal: 'compare-counts'},
    {topic: 'Uses of a school courtyard', labelHeading: 'Use', valueHeading: 'Area (m²)',
        labels: ['Garden', 'Games', 'Walkways', 'Seating'], counts: [14, 28, 22, 16],
        goal: 'share-of-total'},
    {topic: 'Water temperature at noon', labelHeading: 'Date in June', valueHeading: 'Temperature (°C)',
        labels: ['12 June', '13 June', '14 June', '15 June', '16 June', '17 June'], counts: [19, 20, 18, 19, 22, 21],
        goal: 'change-over-time'},
    {topic: 'Time spent on a museum activity', labelHeading: 'Visitor', valueHeading: 'Time (minutes)',
        labels: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'], counts: [12, 6, 21, 14, 16, 11, 19, 12, 27, 24],
        goal: 'interval-frequencies'},
    {topic: 'Length of bean pods', labelHeading: 'Pod', valueHeading: 'Length (cm)',
        labels: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'], counts: [9, 8, 11, 6, 10, 12, 11, 7, 9, 10],
        goal: 'quartiles'}
];

export class DisplayChoiceDataGenerator implements ProblemGenerator<DisplayChoiceProblem, typeof DisplayChoiceDataGeneratorSchema> {
    type = 'statistics' as const;
    schema = DisplayChoiceDataGeneratorSchema;

    generate(): ProblemStub<DisplayChoiceProblem> {
        const {labels, counts, ...study} = cases[Math.floor(random() * cases.length)]!;
        const change = Math.floor(random() * 5);
        return {data: {kind: 'display-choice', ...study,
            rows: labels.map((label, index) => ({label, value: counts[index]! + change}))}};
    }
}
