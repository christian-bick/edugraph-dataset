import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {affineCalculusIntegral, calculusFraction} from '../../../types/calculus-affine.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {RateAccumulationProblem} from '../../../types/problems.ts';
import {rateAccumulation} from '../../../types/rate-accumulation-problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {RateAccumulationsGeneratorSchema, type RateAccumulationsGeneratorConfig} from './spec.ts';

const id = 'rate-accumulations';

export class RateAccumulationsGenerator implements ProblemGenerator<RateAccumulationProblem, RateAccumulationsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = RateAccumulationsGeneratorSchema;

    generate(config: RateAccumulationsGeneratorConfig) {
        validateConfigFields(id, config, ['task']);
        const {task} = config;
        if (task !== 'stock' && task !== 'meaning' && task !== 'theorem') {
            throw new GeneratorValidationError(id, 'Expected one accumulation study.');
        }
        const start = randomInteger(0, 2), end = start + randomInteger(4, 7);
        const zeroAt = randomInteger(start + 1, end - 1);
        const slope = pick([-3, -2, -1, 1, 2, 3]);
        const rule = {slope, intercept: -slope * zeroAt};
        const net = affineCalculusIntegral(rule, calculusFraction(start), calculusFraction(end));
        const toZero = affineCalculusIntegral(rule, calculusFraction(start), calculusFraction(zeroAt));
        const minimum = Math.min(0, net.numerator / net.denominator, toZero.numerator / toZero.denominator);
        const initial = task === 'meaning' && minimum === 0 && pick([true, false])
            ? 0 : Math.ceil(Math.abs(minimum)) + pick([8, 12, 16, 24]);
        const at = randomInteger(start + 1, end - 1);
        return {data: rateAccumulation(task, pick(['tank', 'hopper'] as const), [start, end], rule, zeroAt, initial, at)};
    }
}
