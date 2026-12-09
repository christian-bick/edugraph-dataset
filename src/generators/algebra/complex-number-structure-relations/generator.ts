import {validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ComplexNumberStructureProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {ComplexNumberStructureRelationsGeneratorSchema, type ComplexNumberStructureRelationsGeneratorConfig as Config} from './spec.ts';

export class ComplexNumberStructureRelationsGenerator implements ProblemGenerator<ComplexNumberStructureProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = ComplexNumberStructureRelationsGeneratorSchema;
    generate(config: Config): ProblemStub<ComplexNumberStructureProblem> {
        validateConfigFields('complex-number-structure-relations', config, []);
        const values = [-7, -5, -3, -2, -1, 0, 0, 1, 2, 3, 5, 7] as const;
        return {data: {unit: {symbol: 'i', square: -1}, components: ['a', 'b'], coefficientField: 'real',
            example: {real: pick(values), imaginary: pick(values)}}};
    }
}
export default new ComplexNumberStructureRelationsGenerator();
