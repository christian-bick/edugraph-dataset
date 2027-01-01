import {random} from '../../../lib/random.ts';
import type {DatedObservationsProblem, ObservationSeries} from '../../../types/dated-observations.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type DatedObservationsGeneratorConfig, DatedObservationsGeneratorSchema} from './spec.ts';

const choose = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const patterns: readonly ObservationSeries[] = [
    [6, 8, 11, 12, 9, 14], [12, 9, 8, 10, 5, 6], [6, 8, 9, 9, 8, 6], [10, 7, 11, 9, 12, 15],
    [9, 10, 6, 11, 8, 4], [8, 9, 7, 13, 11, 10], [4, 8, 7, 12, 10, 13], [14, 11, 7, 9, 5, 8]
];

export class DatedObservationsGenerator implements ProblemGenerator<DatedObservationsProblem, DatedObservationsGeneratorConfig> {
    type = 'statistics' as const;
    schema = DatedObservationsGeneratorSchema;

    generate(): ProblemStub<DatedObservationsProblem> {
        const [a, b, c, d, e, f] = choose(patterns);
        const shift = Math.floor(random() * 15);
        const values = [a + shift, b + shift, c + shift, d + shift, e + shift, f + shift] as const;
        const measure = choose(['temperature', 'water-depth', 'distance'] as const);
        return {data: {kind: 'dated-observations', measure, firstDay: 1 + Math.floor(random() * 24), values,
            intervalStart: choose([0, 1, 2] as const), intervalEnd: choose([3, 4, 5] as const)}};
    }
}
