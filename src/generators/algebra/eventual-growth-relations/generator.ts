import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {EventualGrowthProblem} from '../../../types/eventual-growth-problems.ts';
import {EventualGrowthRelationsGeneratorSchema, type EventualGrowthRelationsGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class EventualGrowthRelationsGenerator implements ProblemGenerator<EventualGrowthProblem, EventualGrowthRelationsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = EventualGrowthRelationsGeneratorSchema;

    generate(config: EventualGrowthRelationsGeneratorConfig) {
        validateConfigFields('eventual-growth-relations', config, ['profile']);
        const {profile} = config;
        if (!profile) throw new GeneratorValidationError('eventual-growth-relations', 'Choose the comparison polynomial.');
        const degree = profile === 'affine' ? 1 : profile === 'quadratic' ? 2 : random() < 0.5 ? 3 : 4;
        const factor = integer(2, 5), shift = integer(1, 4), coefficient = integer(1, 2);
        const base = random() < 0.5 ? 2 : 3;
        const polynomial = (x: number) => factor * (x + shift) ** degree;
        const exponential = (x: number) => coefficient * base ** x;
        let horizon = 2;
        while (exponential(horizon) <= polynomial(horizon + 1) || polynomial(horizon + 2) >= base * polynomial(horizon + 1)) {
            horizon++;
        }
        const checkpoints = [...new Set([0, 1, horizon - 1, horizon, horizon + 1, horizon + 2])]
            .map(input => ({input, polynomial: polynomial(input), exponential: exponential(input)}));
        const data = {degree, factor, shift, coefficient, base, horizon, checkpoints} as const;
        return {data};
    }
}
