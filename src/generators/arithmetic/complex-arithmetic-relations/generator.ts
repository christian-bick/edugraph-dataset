import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {complexArithmetic} from '../../../types/problem-guards/complex-numbers.ts';
import type {ComplexArithmeticProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {ComplexArithmeticRelationsGeneratorSchema, type ComplexArithmeticRelationsGeneratorConfig as Config} from './spec.ts';

const id = 'complex-arithmetic-relations';
const parts = [-5, -4, -3, -2, 2, 3, 4, 5] as const;
const rightOperands = parts.flatMap(real => parts.map(imaginary => ({real, imaginary})));
export class ComplexArithmeticRelationsGenerator implements ProblemGenerator<ComplexArithmeticProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = ComplexArithmeticRelationsGeneratorSchema;
    generate(config: Config): ProblemStub<ComplexArithmeticProblem> {
        validateConfigFields(id, config, ['operation']);
        const {operation} = config;
        if (operation !== 'add' && operation !== 'subtract' && operation !== 'multiply') throw new GeneratorValidationError(id, 'Choose a supported complex operation.');
        const left = {real: pick([-5, -4, -3, -2]), imaginary: pick(parts)};
        const feasible = rightOperands.map(right => complexArithmetic(operation, left, right))
            .filter(({result}) => result.real !== 0 && result.imaginary !== 0);
        return {data: pick(feasible)};
    }
}
export default new ComplexArithmeticRelationsGenerator();
