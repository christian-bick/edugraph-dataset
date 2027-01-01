import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {composeMatrixProcess, reverseMatrixProcess} from '../../../types/problem-guards/staged-matrix-process.ts';
import type {StagedMatrixProcessProblem} from '../../../types/problems.ts';
import {StagedMatrixProcessesGeneratorSchema, type StagedMatrixProcessesGeneratorConfig as Config} from './spec.ts';

const id = 'staged-matrix-processes';
const index = (count: number) => Math.floor(random() * count);
const entries = (rows: number, columns: number, max: number) =>
    Array.from({length: rows}, () => Array.from({length: columns}, () => 1 + index(max)));
const forwardRules = [[[2, 1], [1, 2]], [[3, 1], [2, 1]], [[1, 2], [2, 3]], [[4, 1], [1, 2]]] as const;

export class StagedMatrixProcessesGenerator implements ProblemGenerator<StagedMatrixProcessProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = StagedMatrixProcessesGeneratorSchema;

    generate(config: Config): ProblemStub<StagedMatrixProcessProblem> {
        validateConfigFields(id, config, ['profile']);
        switch (config.profile) {
            case 'composition':
                return {data: composeMatrixProcess(index(2) ? 'classroom-kits' : 'display-stands',
                    entries(2, 3, 4), entries(3, 3, 5), [index(2), index(3)])};
            case 'reversal':
                return {data: reverseMatrixProcess(index(2) ? 'printing' : 'seed-packing',
                    forwardRules[index(forwardRules.length)]!, entries(2, 1, 7))};
            default: throw new GeneratorValidationError(id, 'Choose composition or reversal.');
        }
    }
}
