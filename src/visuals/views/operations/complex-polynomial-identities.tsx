import type {ComplexLinearRoot, ComplexPolynomialIdentityProblem, GaussianCoefficient} from '../../../types/complex-polynomial-identity-problems.ts';
import {isComplexPolynomialIdentityProblem} from '../../../types/problem-guards/complex-polynomial-identity.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {signedInteger} from './polynomial-operation-display.tsx';

type Props = {data: ComplexPolynomialIdentityProblem; answer: boolean};
const power = ['', 'x', 'x²', 'x³'];
const coefficientOf = (n: number, term: string) => (Math.abs(n) === 1 && term ? '' : Math.abs(n)) + term;
function append(expression: string, n: number, term = '') {
    if (!n) return expression;
    const sign = expression ? (n < 0 ? ' − ' : ' + ') : (n < 0 ? '−' : '');
    return expression + sign + coefficientOf(n, term);
}
const gaussian = (value: GaussianCoefficient) => append(append('', value.real), value.imaginary, 'i') || '0';
const group = (value: string) => '(' + value + ')';
const shifted = (h: number) => append('x', -h);
const scalar = (n: number, term: string) => append('', n, term);

function expanded(data: ComplexPolynomialIdentityProblem) {
    let result = '';
    for (let degree = data.degree; degree >= 0; degree--) {
        const c = data.coefficients[degree]!;
        if (c.real && c.imaginary) {
            const term = gaussian(c);
            result += (result ? ' + ' : '') + group(term) + power[degree]!;
        } else {
            result = append(result, c.real || c.imaginary, (c.imaginary ? 'i' : '') + power[degree]!);
        }
    }
    return result;
}

function linearFactor(root: ComplexLinearRoot) {
    const value = append(append(append('', root.real), root.radical, '√3'), root.imaginary, 'i');
    const factor = !root.radical && !root.real ? group(append('x', -root.imaginary, 'i')) : group('x − ' + group(value));
    return factor + (root.multiplicity === 2 ? '²' : '');
}
function forms(data: ComplexPolynomialIdentityProblem) {
    const {family, shift, imaginaryPart: b, leading} = data;
    const u = shifted(shift);
    const uPower = shift === 0 ? u : group(u);
    const plus = group(append(u, b, 'i'));
    const v = append('', b, 'i');
    const scaledSum = (value: string) => leading === 1 ? value : scalar(leading, group(value));
    if (family === 'binomial-square') return {
        source: scalar(leading, plus + '²'), law: '(u + v)² = u² + 2uv + v²',
        task: 'Expand the square and collect like powers of x.', result: expanded(data),
        substitution: '2uv = ' + scalar(2 * b, 'i' + uPower) + ' and v² = ' + signedInteger(-(b ** 2)) + '.'
    };
    if (family === 'sum-of-cubes') return {
        source: scaledSum(append(uPower + '³', -(b ** 3), 'i')), law: 'u³ + v³ = (u + v)(u² − uv + v²)',
        task: 'Use the sum of cubes to rewrite the polynomial as a linear factor times a quadratic factor, retaining the leading multiplier.',
        result: scalar(leading, plus + group(append(append(uPower + '²', -b, 'i' + uPower), -(b ** 2)))),
        substitution: 'v³ = ' + append('', -(b ** 3), 'i') + ' and v² = ' + signedInteger(-(b ** 2)) + '.'
    };
    return {
        source: scaledSum(append(uPower + '²', b ** 2)), law: 'u² − v² = (u + v)(u − v)',
        task: 'Rewrite the sum of squares as a product of linear factors over ℂ.',
        result: scalar(leading, plus + group(append(u, -b, 'i'))),
        substitution: 'v² = ' + group(v) + '² = ' + signedInteger(-(b ** 2)) + '.'
    };
}
function validate(id: string, data: ComplexPolynomialIdentityProblem) {
    if (!isComplexPolynomialIdentityProblem(data)) throw new ViewValidationError(id, 'Expected a complex polynomial identity with complete linear factors.');
}

export function ComplexPolynomialIdentityRewriteTask({data, answer}: Props) {
    validate('complex-polynomial-identity-rewrite', data);
    const {law, source, task, substitution, result} = forms(data);
    return <ExerciseCard title="Rewrite a complex polynomial">
        <p>Let x ∈ ℂ and i² = −1.</p>
        <p className="font-serif text-xl">P(x) = {source}</p>
        <p>{task}</p>
        {answer && <WorkedAnswer>
            <p>In {law}, take u = {shifted(data.shift)} and v = {append('', data.imaginaryPart, 'i')}.
                {' '}{substitution}</p>
            <p className="font-serif text-xl">{source} = {result}</p>
            <p>The identity holds for every complex x.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function FundamentalTheoremStatementTask({data, answer}: Props) {
    validate('fundamental-theorem-statement', data);
    const factored = scalar(data.leading, data.roots.map(linearFactor).join(''));
    return <ExerciseCard title="State the Fundamental Theorem of Algebra">
        <p>This degree-{data.degree} polynomial has the following factorization over ℂ.</p>
        <p className="font-serif text-xl">P(x) = {expanded(data)}</p>
        <p className="font-serif text-xl">P(x) = {factored}</p>
        <p>State the general theorem for every nonconstant polynomial with complex coefficients. If you state it in terms of degree, say how repeated roots count.</p>
        {answer && <WorkedAnswer>
            <p>Every nonconstant polynomial with complex coefficients has a complex root.</p>
            <p>Equivalently, a polynomial of degree n ≥ 1 and leading coefficient a ≠ 0 factors over ℂ as
                {' '}a(x − r₁)⋯(x − rₙ). It has exactly n roots counted with multiplicity.</p>
            <p>Here the {data.degree} linear factors {data.roots.some(root => root.multiplicity === 2)
                ? 'include the same factor twice, giving a root of multiplicity two.' : 'give distinct roots.'}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
