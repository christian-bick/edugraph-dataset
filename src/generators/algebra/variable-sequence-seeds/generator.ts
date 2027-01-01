import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {VariableSequenceProblem} from '../../../types/variable-sequence.ts';
import {type VariableSequenceSeedsGeneratorConfig, VariableSequenceSeedsGeneratorSchema} from './spec.ts';

export class VariableSequenceSeedsGenerator implements ProblemGenerator<VariableSequenceProblem, VariableSequenceSeedsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = VariableSequenceSeedsGeneratorSchema;

    generate(config: VariableSequenceSeedsGeneratorConfig): ProblemStub<VariableSequenceProblem> {
        validateConfigFields('variable-sequence-seeds', config, ['rule']);
        const {rule} = config;
        if (rule !== 'add' && rule !== 'multiply') throw new GeneratorValidationError('variable-sequence-seeds', 'Choose repeated addition or multiplication.');
        return {data: {kind: 'variable-sequence', variable: 'a', rule, amount: 2 + Math.floor(random() * 8)}};
    }
}
