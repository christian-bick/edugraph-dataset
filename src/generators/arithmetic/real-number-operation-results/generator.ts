import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RealNumberOperationProofProblem} from '../../../types/problems.ts';
import {RealNumberOperationResultsGeneratorSchema, type RealNumberOperationResultsGeneratorConfig} from './spec.ts';

const id = 'real-number-operation-results';
const draw = (letters: string) => letters[Math.floor(random() * letters.length)]!;

export class RealNumberOperationResultsGenerator implements ProblemGenerator<RealNumberOperationProofProblem, RealNumberOperationResultsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = RealNumberOperationResultsGeneratorSchema;

    generate(config: RealNumberOperationResultsGeneratorConfig): ProblemStub<RealNumberOperationProofProblem> {
        validateConfigFields(id, config, ['operands', 'operation']);
        const {operands, operation} = config;
        if (operation !== 'sum' && operation !== 'product') throw new GeneratorValidationError(id, 'Unknown operation.');
        switch (operands) {
            case 'rational-closure':
                return {data: {kind: operands, operation,
                    numerators: [draw('ahm'), draw('ckp')], denominators: [draw('bjn'), draw('dfq')]}};
            case 'mixed-rationality': {
                const hypothesis = operation === 'sum'
                    ? {operation, rationalDomain: 'rational'} as const
                    : {operation, rationalDomain: 'nonzero-rational'} as const;
                return {data: {kind: operands, ...hypothesis,
                    rational: draw('rabc'), irrational: draw('xyzt'), result: draw('spuw')}};
            }
            default:
                throw new GeneratorValidationError(id, 'Unknown operand classes.');
        }
    }
}
