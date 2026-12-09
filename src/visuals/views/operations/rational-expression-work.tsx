import type {ReactNode} from 'react';
import type {PolynomialCoefficients} from '../../../types/polynomial-operation-problems.ts';
import type {RationalExpressionOperand, RationalExpressionOperationProblem, RationalOperation} from '../../../types/rational-expression-operation-problems.ts';
import {isRationalExpressionOperation} from '../../../types/problem-guards/rational-expression-operation.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {Polynomial, PolynomialCard, signedInteger} from './polynomial-operation-display.tsx';

type Props = {data: RationalExpressionOperationProblem; answer: boolean};
const signs: Record<RationalOperation, string> = {sum: '+', difference: '−', product: '×', quotient: '÷'};
const titles: Record<RationalOperation, string> = {sum: 'Add the rational expressions.', difference: 'Subtract the rational expressions.',
    product: 'Multiply the rational expressions.', quotient: 'Divide the rational expressions.'};
const poly = (value: PolynomialCoefficients) => <Polynomial values={value} symbol="x"/>;
const isOne = (p: PolynomialCoefficients) => p.length === 1 && p[0] === 1;
const restrictions = (roots: readonly number[]) => [...new Set(roots)].map(root => `x ≠ ${signedInteger(root)}`).join(', ');
const Answer = ({children}: {children: ReactNode}) => <section className="space-y-2 rounded-lg border border-emerald-500 bg-emerald-50 p-4 text-emerald-950">{children}</section>;
const Given = ({children}: {children: ReactNode}) => <div className="space-y-2 rounded-lg bg-slate-100 p-4">{children}</div>;

function validate(id: string, data: RationalExpressionOperationProblem) {
    validateProblemData(id, data, ['left', 'right', 'operation', 'common', 'results', 'example']);
    if (!isRationalExpressionOperation(data)) throw new ViewValidationError(id, 'The polynomial factors, simplified results and original domain restrictions must agree.');
}

function Fraction({top, bottom}: {top: ReactNode; bottom: ReactNode}) {
    return <span className="mx-1 inline-flex flex-col items-center align-middle font-serif leading-tight">
        <span className="w-full border-b border-current px-1 pb-0.5 text-center">{top}</span>
        <span className="px-1 pt-0.5">{bottom}</span>
    </span>;
}
const ratio = (a: PolynomialCoefficients, b: PolynomialCoefficients) =>
    isOne(b) ? poly(a) : <Fraction top={poly(a)} bottom={poly(b)}/>;
const operand = (v: RationalExpressionOperand) => ratio(v.numerator.coefficients, v.denominator.coefficients);

export function RationalExpressionCalculation({data, answer}: Props) {
    validate('rational-expression-calculation', data);
    const {left, right, operation, common} = data;
    const result = data.results[operation], additive = operation === 'sum' || operation === 'difference';
    const a = left.numerator.coefficients, b = left.denominator.coefficients;
    const c = right.numerator.coefficients, d = right.denominator.coefficients;
    return <PolynomialCard title={titles[operation]}>
        <Given><p className="font-serif text-2xl">{operand(left)} {signs[operation]} {operand(right)}</p>
            <p>Give the simplified result and all real inputs excluded by the original expression.</p></Given>
        {answer && <Answer>
            {additive ? <p>Use the common denominator {poly(common.denominator)}.
                {' '}The numerator is ({poly(common.leftNumerator)}) {signs[operation]} ({poly(common.rightNumerator)})
                {operation === 'difference' && <> = ({poly(common.leftNumerator)}) + ({poly(common.negatedRightNumerator)})</>} = {poly(result.rawNumerator)}.</p>
                : <p>{operation === 'quotient' ? 'Multiply by the reciprocal of the second expression.' : 'Multiply the numerators and multiply the denominators.'}
                    {' '}{ratio(a, b)} × {operation === 'quotient' ? ratio(d, c) : ratio(c, d)} = {ratio(result.rawNumerator, result.rawDenominator)}.</p>}
            {!isOne(result.cancelled) && <p>Cancel the common factor ({poly(result.cancelled)}) from the numerator and denominator.</p>}
            <p className="font-serif text-2xl"><strong>{ratio(result.numerator, result.denominator)}</strong></p>
            <p>The first denominator requires {restrictions(left.denominator.roots)}. The second requires {restrictions(right.denominator.roots)}.</p>
            {operation === 'quotient' && <p>The divisor must also be nonzero. Its numerator {poly(c)} requires {restrictions(right.numerator.roots)}.</p>}
            <p><strong>Original domain:</strong> all real x with {restrictions(result.excludedInputs)}.</p>
        </Answer>}
    </PolynomialCard>;
}

export function RationalExpressionClosure({data, answer}: Props) {
    validate('rational-expression-closure-explanation', data);
    const {example, left, right} = data;
    return <PolynomialCard title="Why do rational expressions stay closed under these operations?">
        <Given><p>Consider {operand(left)} and {operand(right)}. At x = {example.input}, these are the rational numbers
            {' '}<Fraction top={example.left[0]} bottom={example.left[1]}/> and <Fraction top={example.right[0]} bottom={example.right[1]}/>.</p>
            <p>Now take arbitrary polynomials A, B, C and D with rational coefficients. Let B and D be nonzero polynomials.</p></Given>
        <p>Write the sum, difference, product and quotient of A/B and C/D. Explain why the rational-number rules still work, when division is allowed and which inputs must stay excluded.</p>
        {answer && <Answer>
            <div className="grid grid-cols-2 gap-3 text-xl">
                <p>A/B + C/D = <Fraction top="AD + BC" bottom="BD"/></p>
                <p>A/B − C/D = <Fraction top="AD − BC" bottom="BD"/></p>
                <p>A/B × C/D = <Fraction top="AC" bottom="BD"/></p>
                <p>A/B ÷ C/D = <Fraction top="AD" bottom="BC"/></p>
            </div>
            <p>Sums, differences and products of polynomials are polynomials, just as these operations on integers give integers. A product of nonzero polynomials is nonzero, so each allowed result is again a quotient of polynomials.</p>
            <p>Division requires C/D to be a nonzero expression, so C cannot be the zero polynomial. This is the same restriction as dividing rational numbers by a nonzero rational number.</p>
            <p>For numerical inputs, keep B(x) ≠ 0 and D(x) ≠ 0 throughout. Division also requires C(x) ≠ 0. Cancellation never restores an excluded input.</p>
            <p>For the displayed pair, division therefore requires {restrictions(data.results.quotient.excludedInputs)}.</p>
        </Answer>}
    </PolynomialCard>;
}
