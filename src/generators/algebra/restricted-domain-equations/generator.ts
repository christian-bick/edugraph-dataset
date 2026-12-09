import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RestrictedDomainEquationProblem} from '../../../types/problems.ts';
import {combinePolynomials} from '../../../types/problem-guards/polynomial-operation.ts';
import {splitPolynomial} from '../../../types/problem-guards/rational-expression-operation.ts';
import {radicalEquation, rationalEquation} from '../../../types/problem-guards/restricted-domain-equation.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {RestrictedDomainEquationsGeneratorSchema, type RestrictedDomainEquationsGeneratorConfig} from './spec.ts';

function upstreamTrip(): RestrictedDomainEquationProblem['upstreamTrip'] {
    const currentKmh = randomInteger(1, 6), netSpeed = randomInteger(2, 12), hours = randomInteger(2, 8);
    const distanceKm = hours * netSpeed, stillWaterKmh = netSpeed + currentKmh;
    return {currentKmh, distanceKm, hours, stillWaterKmh, equation: rationalEquation([distanceKm], [hours], currentKmh, false, [stillWaterKmh])};
}

function denominatorExample() {
    const pole = randomInteger(-9, 9);
    const secondRoot = pole + pick([-5, -3, -2, 0, 0, 1, 2, 4]);
    const constant = pick([-1, 1]) * randomInteger(1, 12);
    const roots = [pole, secondRoot];
    const numerator = combinePolynomials(splitPolynomial(roots).coefficients, [constant], 'sum');
    return {equation: rationalEquation(numerator, [constant], pole, true, roots), extraneousInput: pole};
}

const mixedRoots = [[-3, 1], [-1, 3], [-2, 3], [-4, 1], [-3, 2], [-1, 4]] as const;
const squareRoots = [...mixedRoots, [-3, -1], [1, 2], [0, 2], [2, 2]] as const;

/** Before accepting y=a or y=b, the original radical requires y=x-h to be nonnegative.
 * The radicand (a+b)y-ab makes the squared equation (y-a)(y-b)=0. */
function squareEquation(roots: readonly [number, number]) {
    const [a, b] = roots, h = randomInteger(-9, 9);
    const slope = a + b, constant = -(slope * h + a * b) || 0;
    const shift = pick([-1, 1]) * randomInteger(1, 5);
    return radicalEquation(2, [constant, slope], splitPolynomial([h]).coefficients, shift, [h + a, h + b]);
}

function higherRootEquation() {
    const index = pick([3, 4] as const), right = randomInteger(-3, 3);
    const slope = pick([-1, 1]), input = randomInteger(-9, 9);
    const shift = pick([-1, 1]) * randomInteger(1, 5);
    return radicalEquation(index, [right ** index - slope * input, slope], [right], shift, [input]);
}

export class RestrictedDomainEquationsGenerator implements ProblemGenerator<RestrictedDomainEquationProblem, RestrictedDomainEquationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RestrictedDomainEquationsGeneratorSchema;

    generate(config: RestrictedDomainEquationsGeneratorConfig): ProblemStub<RestrictedDomainEquationProblem> {
        validateConfigFields('restricted-domain-equations', config, ['relation']);
        const trip = upstreamTrip();
        switch (config.relation) {
            case 'rational':
            case 'denominator-example':
            case 'upstream-trip': {
                const construction = denominatorExample();
                const solve = config.relation === 'upstream-trip' || config.relation === 'rational' && pick([true, false])
                    ? trip.equation : construction.equation;
                return {data: {solve, construction, upstreamTrip: trip}};
            }
            case 'radical':
            case 'square':
            case 'squaring-example': {
                const equation = squareEquation(pick(mixedRoots));
                const construction = {equation, extraneousInput: equation.rootsWithMultiplicity[0]!};
                const solve = config.relation === 'radical' ? higherRootEquation()
                    : config.relation === 'square' ? squareEquation(pick(squareRoots)) : equation;
                return {data: {solve, construction, upstreamTrip: trip}};
            }
            default:
                throw new GeneratorValidationError('restricted-domain-equations', 'Choose a rational or radical equation relation.');
        }
    }
}
