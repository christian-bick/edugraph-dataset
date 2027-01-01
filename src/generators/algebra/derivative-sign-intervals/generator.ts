import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {derivativeBehavior, type CriticalFactor} from '../../../types/derivative-behavior-problems.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {DerivativeBehaviorProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {DerivativeSignIntervalsGeneratorSchema, type DerivativeSignIntervalsGeneratorConfig} from './spec.ts';

const id = 'derivative-sign-intervals';
const factor = (root: number, multiplicity: 1 | 2): CriticalFactor => ({kind: 'linear', root, multiplicity});

export class DerivativeSignIntervalsGenerator implements ProblemGenerator<DerivativeBehaviorProblem, DerivativeSignIntervalsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = DerivativeSignIntervalsGeneratorSchema;

    generate(config: DerivativeSignIntervalsGeneratorConfig) {
        validateConfigFields(id, config, ['task']);
        const {task} = config;
        const scale = pick([-12, 12]);
        const constant = randomInteger(-6, 6);
        if (task === 'closed-extrema') {
            const center = randomInteger(-1, 1);
            const left = center - randomInteger(1, 2);
            const right = center + randomInteger(1, 2);
            const factors = [factor(left, 1), factor(center, 1), factor(right, 1)];
            return {data: derivativeBehavior(task, scale, factors, constant, [left - randomInteger(1, 2), right + randomInteger(1, 2)])};
        }
        if (task === 'monotonicity' || task === 'local-extrema') {
            const left = randomInteger(-3, 0);
            const right = left + randomInteger(1, 3);
            const first = pick([1, 2] as const);
            const factors = [factor(left, first), factor(right, first === 1 ? 2 : 1)];
            return {data: derivativeBehavior(task, scale, factors, constant, null)};
        }
        throw new GeneratorValidationError(id, 'Expected one polynomial derivative investigation.');
    }
}
