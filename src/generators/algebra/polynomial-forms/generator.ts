import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PolynomialFactor, PolynomialStructuralRewrite} from '../../../types/polynomial-form-problems.ts';
import type {PolynomialCoefficients} from '../../../types/polynomial-operation-problems.ts';
import type {PolynomialFormsProblem} from '../../../types/problems.ts';
import {expandPolynomialFactors, factorCoefficients} from '../../../types/problem-guards/polynomial-forms.ts';
import {polynomialIdentity, polynomialValue} from '../../../types/problem-guards/polynomial-identity.ts';
import {combinePolynomials} from '../../../types/problem-guards/polynomial-operation.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {PolynomialFormsGeneratorSchema, type PolynomialFormsGeneratorConfig} from './spec.ts';

const roots = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
const linear = (root: number, multiplicity = 1): PolynomialFactor => ({kind: 'linear', root, multiplicity});

/** (x − h)² + k is strictly positive on the real line for k > 0. */
function positiveQuadratic(multiplicity: number): PolynomialFactor {
    const h = randomInteger(-3, 3);
    const k = randomInteger(1, 5);
    return {kind: 'positive-quadratic', linear: h === 0 ? 0 : -2 * h, constant: h * h + k, discriminant: -4 * k, multiplicity};
}

function drawFactors(): PolynomialFormsProblem['factors'] {
    const first = pick(roots);
    const second = pick(roots.filter(root => root !== first));
    switch (randomInteger(0, 4)) {
        case 0: return [linear(first), linear(second), linear(pick(roots.filter(root => root !== first && root !== second)))];
        case 1: return [linear(first, 2), linear(second, randomInteger(1, 2))];
        case 2: return [linear(first, 3)];
        case 3: return [linear(first, randomInteger(1, 2)), positiveQuadratic(1)];
        default: return [positiveQuadratic(2)];
    }
}

type Form = Pick<PolynomialFormsProblem, 'factors' | 'leadingCoefficient' | 'structuralRewrite' | 'identity'>;

function drawForm(kind: PolynomialStructuralRewrite['kind']): Form {
    if (kind === 'product-expansion') {
        const factors = drawFactors();
        const leadingCoefficient = pick([-3, -2, -1, 1, 2, 3]);
        const [first, ...others] = factors;
        const remaining = first.multiplicity > 1 ? [{...first, multiplicity: first.multiplicity - 1}, ...others] : others;
        return {factors, leadingCoefficient, structuralRewrite: {kind},
            identity: polynomialIdentity(factorCoefficients(first), expandPolynomialFactors(leadingCoefficient, remaining))};
    }

    // Both sides use the same free variable. All B.3 factor and zero certificates remain valid.
    const a = randomInteger(1, 4), square = a * a;
    const first: PolynomialCoefficients = [0, 0, 1];
    const second: PolynomialCoefficients = [kind === 'binomial-square' ? pick([-square, square]) : square];
    const plus = combinePolynomials(first, second, 'sum');
    const positive = (multiplicity: number): PolynomialFactor => ({
        kind: 'positive-quadratic', linear: 0, constant: square, discriminant: -4 * square, multiplicity});
    const factors: Form['factors'] = kind === 'difference-of-squares' ? [linear(-a), linear(a), positive(1)]
        : second[0] < 0 ? [linear(-a, 2), linear(a, 2)] : [positive(2)];
    const left = kind === 'difference-of-squares' ? combinePolynomials(first, second, 'difference') : plus;
    return {factors, leadingCoefficient: 1, structuralRewrite: {kind, first, second}, identity: polynomialIdentity(left, plus)};
}

export class PolynomialFormsGenerator implements ProblemGenerator<PolynomialFormsProblem, PolynomialFormsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = PolynomialFormsGeneratorSchema;

    generate(config: PolynomialFormsGeneratorConfig): ProblemStub<PolynomialFormsProblem> {
        validateConfigFields('polynomial-forms', config, ['source']);
        const source = config.source;
        let kind: PolynomialStructuralRewrite['kind'];
        if (source === 'factored' || source === 'structural-product' || source === 'graph-expanded') kind = 'product-expansion';
        else if (source === 'identity' || source === 'specialized-identity') kind = pick(['product-expansion', 'difference-of-squares', 'binomial-square'] as const);
        else if (source === 'difference-of-squares' || source === 'binomial-square') kind = source;
        else throw new GeneratorValidationError('polynomial-forms', 'Expected a supported polynomial form.');
        const form = drawForm(kind);
        const {factors, leadingCoefficient, identity} = form;
        const realZeros = factors.flatMap(factor => factor.kind === 'linear' ? [factor.root] : []).sort((a, b) => a - b);
        const coefficients = expandPolynomialFactors(leadingCoefficient, factors);
        const symbol = pick(['x', 't', 'u'] as const);
        let specialization = null;
        if (source === 'specialized-identity') {
            const input = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6].filter(n => {
                const left = polynomialValue(identity.left, n);
                return (left < -1n || left > 1n) && !realZeros.includes(n);
            }));
            specialization = {input, left: Number(polynomialValue(identity.left, input)),
                right: Number(polynomialValue(identity.right, input)), value: Number(polynomialValue(coefficients, input))};
        }
        return {data: {...form, symbol, domain: 'real', sourceForm: source === 'factored' ? 'factored' : 'expanded', coefficients, realZeros,
            integerConsequence: {kind: kind === 'binomial-square' ? 'perfect-square' : 'factor-divisibility', specialization}}};
    }
}

export default new PolynomialFormsGenerator();
