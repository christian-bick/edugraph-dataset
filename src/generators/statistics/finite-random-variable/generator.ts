import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {FiniteRandomVariableProblem} from '../../../types/random-variable-problems.ts';
import {FiniteRandomVariableGeneratorSchema, type FiniteRandomVariableGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class FiniteRandomVariableGenerator implements ProblemGenerator<FiniteRandomVariableProblem, FiniteRandomVariableGeneratorConfig> {
    type = 'statistics' as const;
    schema = FiniteRandomVariableGeneratorSchema;

    generate(config: FiniteRandomVariableGeneratorConfig) {
        validateConfigFields('finite-random-variable', config, ['evidence']);
        const {evidence} = config;
        if (!evidence) throw new GeneratorValidationError('finite-random-variable', 'Choose the source of the outcome probabilities.');
        const baseline = integer(0, 3), step = integer(1, 4);
        const values = [baseline, baseline + step, baseline + 3 * step];
        const highCount = integer(2, 4);
        const shift = integer(0, 7);
        const counts = [2, 6 - highCount, highCount];
        const sectors = values.flatMap((value, i) => Array<number>(counts[i]!).fill(value));
        const ordered = [...sectors.slice(shift), ...sectors.slice(0, shift)];
        const distribution = values.map((value, index) => {
            const count = evidence === 'empirical' ? integer(3, 22) : counts[index]!;
            return {value, count};
        });
        const total = distribution.reduce((sum, item) => sum + item.count, 0);
        const weightedTotal = distribution.reduce((sum, item) => sum + item.value * item.count, 0);
        const data = {unit: 'points' as const, evidence, sectors: ordered, distribution, total, weightedTotal};
        return {data};
    }
}
