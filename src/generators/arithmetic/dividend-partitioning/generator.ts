import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {DividendPartitioningProblem} from '../../../types/problems.ts';
import {type DividendPartitioningGeneratorConfig, DividendPartitioningGeneratorSchema} from './spec.ts';

const GENERATOR_ID = 'dividend-partitioning';

export class DividendPartitioningGenerator implements ProblemGenerator<
    DividendPartitioningProblem, DividendPartitioningGeneratorConfig
> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = DividendPartitioningGeneratorSchema;

    generate(config: DividendPartitioningGeneratorConfig): ProblemStub<DividendPartitioningProblem> {
        validateConfigFields(GENERATOR_ID, config, ['maximum']);
        if (config.maximum !== 1000) {
            throw new GeneratorValidationError(GENERATOR_ID, 'Expected the three-digit dividend range.');
        }

        const divisor = 2 + Math.floor(3 * random());
        const tensQuotient = 70 + 10 * Math.floor(3 * random());
        const onesQuotient = 1 + Math.floor(9 * random());
        const tensDividend = tensQuotient * divisor;
        const onesDividend = onesQuotient * divisor;
        return {data: {
            kind: 'dividend-partitioning',
            dividend: tensDividend + onesDividend,
            divisor,
            quotient: tensQuotient + onesQuotient,
            parts: [
                {dividend: tensDividend, quotient: tensQuotient},
                {dividend: onesDividend, quotient: onesQuotient}
            ]
        }};
    }
}
