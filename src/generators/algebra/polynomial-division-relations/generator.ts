import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PolynomialDivisionStep} from '../../../types/polynomial-division-problems.ts';
import type {PolynomialCoefficients} from '../../../types/polynomial-operation-problems.ts';
import type {PolynomialDivisionProblem} from '../../../types/problems.ts';
import {combinePolynomials} from '../../../types/problem-guards/polynomial-operation.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {PolynomialDivisionRelationsGeneratorSchema, type PolynomialDivisionRelationsGeneratorConfig} from './spec.ts';

const nonzero = () => pick([-3, -2, -1, 1, 2, 3] as const);

/** The constructed input lies in Z[x]; every long-division term is integral, including for nonmonic divisors. */
export function divideWithIntegerTerms(dividend: PolynomialCoefficients, divisor: PolynomialCoefficients) {
    if (divisor.length < 2) throw new GeneratorValidationError('polynomial-division-relations', 'The divisor must be nonconstant.');
    let remaining = dividend;
    let quotient: PolynomialCoefficients = [0];
    const steps: PolynomialDivisionStep[] = [];
    while (remaining.length >= divisor.length) {
        const degree = remaining.length - divisor.length;
        const coefficient = remaining[remaining.length - 1] / divisor[divisor.length - 1];
        if (!Number.isSafeInteger(coefficient)) throw new GeneratorValidationError('polynomial-division-relations', 'Expected an exact integer quotient term.');
        const term = Array.from({length: degree + 1}, (_, i) => i === degree ? coefficient : 0) as [number, ...number[]];
        const subtrahend = combinePolynomials(term, divisor, 'product');
        const after = combinePolynomials(remaining, subtrahend, 'difference');
        steps.push({before: remaining, quotientTerm: term, subtrahend, after});
        remaining = after;
        quotient = combinePolynomials(quotient, term, 'sum');
    }
    if (!steps.length) throw new GeneratorValidationError('polynomial-division-relations', 'The dividend must admit a quotient term.');
    return {quotient, remainder: remaining, steps: steps as [PolynomialDivisionStep, ...PolynomialDivisionStep[]]};
}

export class PolynomialDivisionRelationsGenerator implements ProblemGenerator<PolynomialDivisionProblem, PolynomialDivisionRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = PolynomialDivisionRelationsGeneratorSchema;

    generate(config: PolynomialDivisionRelationsGeneratorConfig): ProblemStub<PolynomialDivisionProblem> {
        validateConfigFields('polynomial-division-relations', config, ['relation']);
        const relation = config.relation;
        if (!relation || !['linear-identity', 'linear-evaluation', 'linear-divisibility', 'rational-decomposition'].includes(relation)) {
            throw new GeneratorValidationError('polynomial-division-relations', 'Choose a supported division relation.');
        }
        const input = nonzero();
        const linearDivisor: PolynomialCoefficients = [-input, 1];
        const general = relation === 'rational-decomposition';
        const quadratic = general && random() < 0.75;
        const other = quadratic ? pick([input, -input, input + 1, input + 2]) : input;
        const leading = general ? randomInteger(1, 3) : 1;
        const roots: PolynomialDivisionProblem['roots'] = quadratic && other !== input
            ? [{value: input, multiplicity: 1}, {value: other, multiplicity: 1}]
            : [{value: input, multiplicity: quadratic ? 2 : 1}];
        const monic = quadratic ? combinePolynomials(linearDivisor, [-other, 1], 'product') : linearDivisor;
        const divisor = combinePolynomials([leading], monic, 'product');
        const quotient: PolynomialCoefficients = relation === 'linear-identity' || relation === 'linear-divisibility' && random() < 0.5
            ? [nonzero(), nonzero()] : [nonzero(), randomInteger(-3, 3), nonzero()];
        const valueAtInput = random() < 0.45 ? 0 : nonzero();
        // A proper linear remainder may itself contain x − input. The original
        // denominator still excludes that root, whether or not cancellation occurs.
        const slope = quadratic && random() < 0.65 ? nonzero() : 0;
        const remainder: PolynomialCoefficients = slope ? [valueAtInput - slope * input, slope] : [valueAtInput];
        const dividend = combinePolynomials(combinePolynomials(divisor, quotient, 'product'), remainder, 'sum');
        const division = divideWithIntegerTerms(dividend, divisor);
        const linear = divideWithIntegerTerms(dividend, linearDivisor);
        return {data: {dividend, divisor, ...division, roots,
            linear: {input, quotient: linear.quotient, valueAtInput: linear.remainder[0]}}};
    }
}
