import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {MatrixEntrywiseProblem} from '../../../types/problems.ts';
import {MatrixEntrywisePairGeneratorSchema, type MatrixEntrywisePairGeneratorConfig as Config} from './spec.ts';

export class MatrixEntrywisePairGenerator implements ProblemGenerator<MatrixEntrywiseProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = MatrixEntrywisePairGeneratorSchema;
    generate(config: Config): ProblemStub<MatrixEntrywiseProblem> {
        validateConfigFields('matrix-entrywise-pair', config, ['operation', 'profile']);
        const {operation, profile} = config;
        if ((operation !== 'add' && operation !== 'subtract') || (profile !== 'column-vector' && profile !== 'matrix')) {
            throw new GeneratorValidationError('matrix-entrywise-pair', 'Choose entrywise addition or subtraction and an operand shape.');
        }
        const rows = 2 + Math.floor(random() * 2), cols = profile === 'column-vector' ? 1 : 2 + Math.floor(random() * 2);
        const draw = () => Array.from({length: rows}, () => Array.from({length: cols}, () => Math.floor(random() * 9) - 4));
        const left = draw(), right = draw();
        const result = left.map((row, i) => row.map((a, j) => operation === 'add' ? a + right[i]![j]! : a - right[i]![j]!));
        return {data: {kind: 'matrix-entrywise-pair', profile, operation, left, right, result}};
    }
}
