import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {WrittenAlgorithmChoiceProblem} from '../../../types/problems.ts';
import {buildStandardAddSubtractProblem} from '../standard-add-subtract-work.ts';
import {buildStandardMultiplicationProblem} from '../standard-multiplication-work.ts';
import {writtenAlgorithmChoiceDomains, type WrittenChoiceOperands} from './domain.ts';
import {spec, type WrittenAlgorithmChoiceGeneratorConfig, WrittenAlgorithmChoiceGeneratorSchema} from './spec.ts';

function sample(pairs: readonly WrittenChoiceOperands[]): WrittenChoiceOperands {
    return pairs[Math.floor(random() * pairs.length)]!;
}

export class WrittenAlgorithmChoiceGenerator implements ProblemGenerator<WrittenAlgorithmChoiceProblem, WrittenAlgorithmChoiceGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = WrittenAlgorithmChoiceGeneratorSchema;
    readonly spec = spec;

    generate(config: WrittenAlgorithmChoiceGeneratorConfig): ProblemStub<WrittenAlgorithmChoiceProblem> {
        validateConfigFields('written-algorithm-choice', config, ['operation']);
        const operation = config.operation!;
        if (!Object.hasOwn(writtenAlgorithmChoiceDomains, operation)) {
            throw new GeneratorValidationError('written-algorithm-choice', 'Expected addition, subtraction, or multiplication.');
        }

        const domain = writtenAlgorithmChoiceDomains[operation];
        const shortcut = sample(domain.shortcut);
        const written = sample(domain.written);
        return {data: operation === 'multiplication' ? {
            kind: 'written-algorithm-choice', operation,
            cases: [buildStandardMultiplicationProblem(...shortcut), buildStandardMultiplicationProblem(...written)]
        } : {
            kind: 'written-algorithm-choice', operation,
            cases: [buildStandardAddSubtractProblem(operation, ...shortcut), buildStandardAddSubtractProblem(operation, ...written)]
        }};
    }
}
