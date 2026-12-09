import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {MatrixScalarProblem} from '../../../types/problems.ts';
import {MatrixScalarMultipleGeneratorSchema, type MatrixScalarMultipleGeneratorConfig as Config} from './spec.ts';

export class MatrixScalarMultipleGenerator implements ProblemGenerator<MatrixScalarProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = MatrixScalarMultipleGeneratorSchema;
    generate(config: Config): ProblemStub<MatrixScalarProblem> {
        validateConfigFields('matrix-scalar-multiple', config, []);
        const rows = ['North', 'South', 'West'].slice(0, 2 + Math.floor(random() * 2));
        const columns = ['Blue', 'Gold', 'Green'].slice(0, 2 + Math.floor(random() * 2));
        const entries = rows.map(() => columns.map(() => Math.floor(random() * 9) - 4));
        const scalar = [-3, -2, 0, 2, 3][Math.floor(random() * 5)]!;
        return {data: {kind: 'matrix-scalar-multiple', scalar, payoffs: {rows, columns, entries},
            result: entries.map(row => row.map(x => scalar * x || 0))}};
    }
}
