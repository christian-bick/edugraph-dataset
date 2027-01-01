import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {DisplayChoiceProblem} from '../../../types/statistical-display-decisions.ts';
import {DisplayChoiceDataGeneratorSchema} from './spec.ts';

const cases: readonly (Omit<DisplayChoiceProblem, 'kind' | 'rows'> & {labels: readonly string[]; counts: readonly number[]})[] = [
    {topic: 'Travel choices at a school', labelHeading: 'Travel mode', valueHeading: 'Students',
        labels: ['Bus', 'Walk', 'Bike', 'Car'], counts: [28, 20, 12, 8],
        goal: 'Compare the number of students in each category and see the differences in counts.', chart: 'Bar chart',
        evidence: 'Use the same count scale for all four bars. Differences in bar heights show the differences in numbers of students.',
        alternative: 'In a pie chart, comparing two sector angles gives a less direct reading of the difference in counts.'},
    {topic: 'Uses of a school courtyard', labelHeading: 'Use', valueHeading: 'Area (m²)',
        labels: ['Garden', 'Games', 'Walkways', 'Seating'], counts: [14, 28, 22, 16],
        goal: 'Show the share of the entire courtyard given to each use.', chart: 'Pie chart',
        evidence: 'Use the entire courtyard as one circle. Each sector occupies the same fraction of the circle as its use occupies of the courtyard.',
        alternative: 'Separate bars of area show the absolute sizes directly. The share of the whole takes an additional calculation.'},
    {topic: 'Water temperature at noon', labelHeading: 'Date in June', valueHeading: 'Temperature (°C)',
        labels: ['12 June', '13 June', '14 June', '15 June', '16 June', '17 June'], counts: [19, 20, 18, 19, 22, 21],
        goal: 'Trace rises and falls from one day to the next in date order.', chart: 'Line graph',
        evidence: 'Put the dates in order on the horizontal axis and join consecutive measurements. The segments trace the daily increases and decreases.',
        alternative: 'A histogram combines measurements into temperature intervals and loses the order of the days.'},
    {topic: 'Time spent on a museum activity', labelHeading: 'Visitor', valueHeading: 'Time (minutes)',
        labels: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'], counts: [12, 6, 21, 14, 16, 11, 19, 12, 27, 24],
        goal: 'Show which equal-width time intervals contain the most and fewest visitors.', chart: 'Histogram',
        evidence: 'Put consecutive time intervals of the same width on the horizontal axis. Each bar height shows the number of times in that interval.',
        alternative: 'A box plot summarizes the quartiles and endpoints. Counts in individual time intervals are lost.'},
    {topic: 'Length of bean pods', labelHeading: 'Pod', valueHeading: 'Length (cm)',
        labels: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'], counts: [9, 8, 11, 6, 10, 12, 11, 7, 9, 10],
        goal: 'Show the median and the bounds of the middle half of the lengths in one compact diagram.', chart: 'Box plot',
        evidence: 'The line in the box marks the median. The box edges are the lower and upper quartiles and bound the middle half of the ordered lengths.',
        alternative: 'A histogram shows the counts in length intervals. Its grouping can conceal the exact median and quartiles.'}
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
