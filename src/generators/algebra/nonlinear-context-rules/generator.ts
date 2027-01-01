import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {NonlinearContextRuleProblem} from '../../../types/nonlinear-context-rule.ts';
import {type NonlinearContextRulesGeneratorConfig, NonlinearContextRulesGeneratorSchema} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));
const speeds = [[2, 4], [3, 5], [4, 6], [3, 6], [2, 5], [4, 8]] as const;

export class NonlinearContextRulesGenerator implements ProblemGenerator<NonlinearContextRuleProblem, NonlinearContextRulesGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = NonlinearContextRulesGeneratorSchema;

    generate(config: NonlinearContextRulesGeneratorConfig): ProblemStub<NonlinearContextRuleProblem> {
        validateConfigFields('nonlinear-context-rules', config, ['family']);
        const {family} = config;
        const kind = 'nonlinear-context-rule' as const;
        if (family === 'quadratic') {
            const peakAt = integer(2, 5), decrease = integer(2, 5);
            return {data: {kind, family, peakAt, decrease, peak: decrease * peakAt ** 2 + integer(1, 6)}};
        }
        if (family === 'exponential') return {data: {kind, family, initial: integer(2, 12), factor: integer(2, 4), limit: integer(3, 6)}};
        if (family === 'inverse') {
            const pairs = speeds[integer(0, speeds.length - 1)]!;
            return {data: {kind, family, pairs, product: pairs[0] * pairs[1] * integer(2, 4)}};
        }
        throw new GeneratorValidationError('nonlinear-context-rules', 'Choose a quadratic, exponential or fixed-product rule.');
    }
}
