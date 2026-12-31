import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {calculateExactBinaryValue} from '../../../types/problem-guards/exact-numeric-calculation.ts';
import {calculateRationalPartialSteps} from '../../../types/problem-guards/rational-partial-calculation.ts';
import type {RationalPartialCalculationProblem} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {type RationalPartialCalculationsGeneratorConfig, RationalPartialCalculationsGeneratorSchema} from './spec.ts';

const GENERATOR_ID = 'rational-partial-calculations';
const drawInteger = (lower: number, upper: number): number => lower + Math.floor(random() * (upper - lower + 1));
const signedPairs = [[-1, -1], [-1, 1], [1, -1]] as const;

export class RationalPartialCalculationsGenerator implements ProblemGenerator<
    RationalPartialCalculationProblem, RationalPartialCalculationsGeneratorConfig
> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RationalPartialCalculationsGeneratorSchema;

    generate(config: RationalPartialCalculationsGeneratorConfig): ProblemStub<RationalPartialCalculationProblem> {
        validateConfigFields(GENERATOR_ID, config, ['operation']);
        const {operation} = config;
        if (operation !== 'addition' && operation !== 'subtraction' && operation !== 'multiplication' && operation !== 'division') {
            throw new GeneratorValidationError(GENERATOR_ID, 'Expected one of the four binary operations.');
        }
        const denominator = drawInteger(2, 6);
        const [partSign, fixedSign] = signedPairs[drawInteger(0, signedPairs.length - 1)]!;
        // For division, a dividend of magnitude at most 5/2 and divisor of magnitude
        // at least 1/2 keep both partial quotients and the final quotient within five.
        const division = operation === 'division';
        const first = makeSignedRational(partSign * drawInteger(1, division ? 2 : 3), 1);
        const second = makeSignedRational(partSign * drawInteger(1, division ? Math.floor(denominator / 2) : denominator - 1), denominator);
        const fixed = makeSignedRational(fixedSign * drawInteger(division ? Math.ceil(denominator / 2) : 1, denominator - 1), denominator);
        const whole = calculateExactBinaryValue('addition', first, second);
        const operands = division ? [whole, fixed] as const : [fixed, whole] as const;
        return {data: calculateRationalPartialSteps(operation, operands, [first, second])};
    }
}
