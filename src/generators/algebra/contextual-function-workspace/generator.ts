import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ContextualFunctionWorkspaceProblem} from '../../../types/contextual-function-workspace.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type ContextualFunctionWorkspaceGeneratorConfig, ContextualFunctionWorkspaceGeneratorSchema} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class ContextualFunctionWorkspaceGenerator implements ProblemGenerator<ContextualFunctionWorkspaceProblem, ContextualFunctionWorkspaceGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = ContextualFunctionWorkspaceGeneratorSchema;

    generate(config: ContextualFunctionWorkspaceGeneratorConfig): ProblemStub<ContextualFunctionWorkspaceProblem> {
        validateConfigFields('contextual-function-workspace', config, ['family']);
        const {family} = config;
        if (family !== 'linear' && family !== 'quadratic' && family !== 'exponential') {
            throw new GeneratorValidationError('contextual-function-workspace', 'Choose one contextual rule family.');
        }
        const maxInput = family === 'exponential' ? integer(4, 6) : integer(6, 9);
        return {data: {kind: 'contextual-function-workspace', family, maxInput,
            coefficient: integer(2, 5), other: family === 'exponential' ? integer(2, 3) : integer(3, 10),
            requestedInput: integer(2, maxInput - 1)}};
    }
}
