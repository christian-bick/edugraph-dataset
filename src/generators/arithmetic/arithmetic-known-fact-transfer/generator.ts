import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ScaledArithmeticFactProblem} from '../../../types/problems.ts';
import {scaledFactDomains} from './domain.ts';
import {type ArithmeticKnownFactTransferGeneratorConfig, ArithmeticKnownFactTransferGeneratorSchema} from './spec.ts';

const generatorId = 'arithmetic-known-fact-transfer';

export class ArithmeticKnownFactTransferGenerator implements ProblemGenerator<ScaledArithmeticFactProblem, ArithmeticKnownFactTransferGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = ArithmeticKnownFactTransferGeneratorSchema;

    generate(config: ArithmeticKnownFactTransferGeneratorConfig): ProblemStub<ScaledArithmeticFactProblem> {
        validateConfigFields(generatorId, config, ['operation']);
        if (!config.operation || !Object.hasOwn(scaledFactDomains, config.operation)) {
            throw new GeneratorValidationError(generatorId, 'Expected one of the four whole-number operations.');
        }
        const candidates = scaledFactDomains[config.operation];
        return {data: structuredClone(candidates[Math.floor(random() * candidates.length)]!)};
    }
}
