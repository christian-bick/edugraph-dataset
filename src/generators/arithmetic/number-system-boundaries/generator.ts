import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {NumberSystemBoundaryProblem} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {NumberSystemBoundariesGeneratorSchema, type NumberSystemBoundariesGeneratorConfig} from './spec.ts';

const generatorId = 'number-system-boundaries';
const integer = (minimum: number, maximum: number): number => minimum + Math.floor(random() * (maximum - minimum + 1));

export class NumberSystemBoundariesGenerator implements ProblemGenerator<NumberSystemBoundaryProblem, NumberSystemBoundariesGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = NumberSystemBoundariesGeneratorSchema;

    generate(config: NumberSystemBoundariesGeneratorConfig): ProblemStub<NumberSystemBoundaryProblem> {
        validateConfigFields(generatorId, config, ['operation']);
        const {operation} = config;
        if (operation !== 'subtraction' && operation !== 'division') {
            throw new GeneratorValidationError(generatorId, 'Expected subtraction or division.');
        }
        const minimum = integer(1, 8);
        const maximum = minimum + integer(6, 23);
        const first = integer(minimum, maximum - 1);
        const second = integer(first + 1, maximum);
        const common = {kind: 'number-system-boundary', operandRange: [minimum, maximum]} as const;
        if (operation === 'subtraction') {
            return {data: {...common, operation, minuend: first, subtrahend: second, difference: first - second}};
        }
        return {data: {...common, operation, quotient: {dividend: first, divisor: second, value: makeSignedRational(first, second)}}};
    }
}

export default new NumberSystemBoundariesGenerator();
