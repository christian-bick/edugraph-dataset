import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {MatrixSpecialElementsProblem} from '../../../types/problems.ts';
import {isMatrixSpecialRole, specialMatrixEvidence} from '../../../types/problem-guards/matrix-special-elements.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {MatrixSpecialElementsGeneratorSchema, type MatrixSpecialElementsGeneratorConfig} from './spec.ts';

export class MatrixSpecialElementsGenerator implements ProblemGenerator<MatrixSpecialElementsProblem, MatrixSpecialElementsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = MatrixSpecialElementsGeneratorSchema;
    generate(config: MatrixSpecialElementsGeneratorConfig): ProblemStub<MatrixSpecialElementsProblem> {
        validateConfigFields('matrix-special-elements', config, ['role']);
        if (!isMatrixSpecialRole(config.role)) throw new GeneratorValidationError('matrix-special-elements', 'Choose the additive zero, absorbing zero or multiplicative identity.');
        const rows = randomInteger(2,3), cols = randomInteger(2,3);
        const a = Array.from({length: rows}, () => Array.from({length: cols}, () => randomInteger(-6,6)));
        // The entry used in the worked comparison differs from both zero and one.
        a[0]![0] = pick([-5,-3,-2,2,3,5]);
        const outerRows = config.role === 'zero-product' ? randomInteger(2,4) : rows;
        const outerColumns = config.role === 'zero-product' ? randomInteger(2,4) : cols;
        return {data: specialMatrixEvidence(a, config.role, outerRows, outerColumns)};
    }
}
