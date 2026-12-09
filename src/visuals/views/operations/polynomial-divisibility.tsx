import type {ReactNode} from 'react';
import type {PolynomialDivisionProblem} from '../../../types/polynomial-division-problems.ts';
import type {PolynomialCoefficients} from '../../../types/polynomial-operation-problems.ts';
import {isPolynomialDivision} from '../../../types/problem-guards/polynomial-division.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {Polynomial, PolynomialCard, signedInteger} from './polynomial-operation-display.tsx';

type Props = {data: PolynomialDivisionProblem; answer: boolean};

function validate(viewId: string, data: PolynomialDivisionProblem) {
    validateProblemData(viewId, data, ['dividend', 'divisor', 'quotient', 'remainder', 'steps', 'roots', 'linear']);
    if (!isPolynomialDivision(data)) throw new ViewValidationError(viewId, 'Both divisions, degree reductions and denominator roots must agree.');
}

const Poly = ({p}: {p: PolynomialCoefficients}) => <Polynomial values={p} symbol="x"/>;
const Linear = ({a}: {a: number}) => <Poly p={[-a, 1]}/>;
const Given = ({children}: {children: ReactNode}) => <div className="space-y-2 rounded-lg bg-slate-100 p-4">{children}</div>;
const Answer = ({children}: {children: ReactNode}) => <section className="space-y-2 rounded-lg border border-emerald-500 bg-emerald-50 p-4 text-emerald-950">{children}</section>;
const zero = (p: PolynomialCoefficients) => p.length === 1 && p[0] === 0;

function Fraction({numerator, denominator}: {numerator: PolynomialCoefficients; denominator: PolynomialCoefficients}) {
    return <span className="mx-1 inline-flex flex-col items-center align-middle leading-tight">
        <span className="w-full border-b border-current px-1 pb-0.5 text-center"><Poly p={numerator}/></span>
        <span className="px-1 pt-0.5"><Poly p={denominator}/></span>
    </span>;
}

export function RemainderFactorExplanation({data, answer}: Props) {
    validate('polynomial-remainder-factor-explanation', data);
    const {input, quotient, valueAtInput} = data.linear;
    return <PolynomialCard title="What does the remainder tell you about a factor?">
        <Given><p>Let p have rational coefficients and let a be rational. Dividing by <i>x − a</i> gives</p>
            <p className="font-serif text-2xl">p(x) = (x − a)q(x) + r.</p>
            <p>For example, division of p(x) = <Poly p={data.dividend}/> by <Linear a={input}/> gives quotient <Poly p={quotient}/> and remainder {signedInteger(valueAtInput)}.</p>
        </Given>
        <p>Explain what happens in the identity when x = a. Explain both directions of the connection between p(a) = 0 and x − a being a factor. Apply it to the example.</p>
        {answer && <Answer><p>At x = a the product vanishes, so <strong>p(a) = (a − a)q(a) + r = r</strong>.</p>
            <p>If p(a) = 0, the identity becomes p(x) = (x − a)q(x), so the division is exact. Conversely, if x − a is a factor, its product with the quotient evaluates to zero at a, so p(a) = 0.</p>
            <p>Here p({signedInteger(input)}) = {signedInteger(valueAtInput)}, so <Linear a={input}/> {valueAtInput === 0 ? 'is' : 'is not'} a factor.</p></Answer>}
    </PolynomialCard>;
}

export function RemainderEvaluation({data, answer}: Props) {
    validate('polynomial-remainder-evaluation', data);
    const {input, valueAtInput} = data.linear;
    return <PolynomialCard title="Find the remainder by evaluating the polynomial.">
        <Given><p className="font-serif text-2xl">p(x) = <Poly p={data.dividend}/></p>
            <p>Divide by <Linear a={input}/> over the rationals. Substitute a = {signedInteger(input)} into p.</p></Given>
        <p>Show the substitution and identify the remainder.</p>
        {answer && <Answer><p className="font-serif text-xl">p({signedInteger(input)}) = <Polynomial values={data.dividend} symbol={`(${signedInteger(input)})`}/> = {signedInteger(valueAtInput)}.</p>
            <p>At x = {signedInteger(input)}, the divisor is zero. The Remainder Theorem gives a <strong>remainder of {signedInteger(valueAtInput)}</strong>.</p></Answer>}
    </PolynomialCard>;
}

export function PolynomialFactorTest({data, answer, direction}: Props & {direction: 'from-value' | 'from-factor' | undefined}) {
    validate('polynomial-factor-test', data);
    if (direction !== 'from-value' && direction !== 'from-factor') throw new ViewValidationError('polynomial-factor-test', 'Choose the stated premise.');
    const {input, valueAtInput} = data.linear;
    const factor = <Linear a={input}/>;
    const at = <>p({signedInteger(input)})</>;
    const divides = valueAtInput === 0;
    return <PolynomialCard title={direction === 'from-value' ? 'Does this linear factor divide p(x)?' : 'What follows about the polynomial value?'}>
        <Given><p>Over the rationals, p(x) = <Poly p={data.dividend}/>.</p>
            <p>{direction === 'from-value' ? <>You know {at} = {signedInteger(valueAtInput)}. Decide whether {factor} is a factor.</>
                : <>You know {factor} {divides ? 'divides' : 'does not divide'} p(x). Decide whether {at} is zero.</>}</p></Given>
        <p>Explain how the factor criterion connects the given fact to your conclusion.</p>
        {answer && <Answer><p>A linear polynomial x − a divides p exactly when p(a) = 0.</p>
            <p>{direction === 'from-value' ? <>{at} = {signedInteger(valueAtInput)}, so <strong>{factor} {divides ? 'is' : 'is not'} a factor</strong>.</>
                : <>{factor} {divides ? 'is' : 'is not'} a factor, so <strong>{at} {divides ? '= 0' : '≠ 0'}</strong>.</>}</p></Answer>}
    </PolynomialCard>;
}

/** SymPy input/output expressions use explicit multiplication and Python exponentiation. */
export function sympyPolynomial(p: PolynomialCoefficients): string {
    const terms: string[] = [];
    for (let degree = p.length - 1; degree >= 0; degree--) {
        const c = p[degree];
        if (c === 0) continue;
        const magnitude = Math.abs(c);
        const power = degree > 1 ? `x**${degree}` : 'x';
        const term = degree === 0 ? String(magnitude) : magnitude === 1 ? power : `${magnitude}*${power}`;
        terms.push((c < 0 ? terms.length ? ' - ' : '-' : terms.length ? ' + ' : '') + term);
    }
    return terms.length ? terms.join('') : '0';
}

export function PolynomialDivisionRewrite({data, answer, digital}: Props & {digital: boolean | undefined}) {
    validate('polynomial-division-rewrite', data);
    if (typeof digital !== 'boolean') throw new ViewValidationError('polynomial-division-rewrite', 'The tool setting must be resolved.');
    const {dividend, divisor, quotient, remainder} = data;
    const leading = divisor[divisor.length - 1];
    return <PolynomialCard title="Write the polynomial quotient plus the remainder fraction.">
        <Given><p className="font-serif text-2xl"><Fraction numerator={dividend} denominator={divisor}/></p>
            <p>Divide over the rationals. Give the rewritten expression for real x and state its original domain.</p>
            {digital && <div className="rounded border border-slate-300 bg-white p-3">
                <p className="mb-1 font-semibold">SymPy · quotient and remainder</p>
                <pre className="whitespace-pre-wrap break-words font-mono text-sm">{`>>> from sympy import QQ, div, sstr, symbols\n>>> x = symbols('x')\n>>> result = div(${sympyPolynomial(dividend)}, ${sympyPolynomial(divisor)}, x, domain=QQ)\n>>> print(sstr(result, order='lex'))\n(${sympyPolynomial(quotient)}, ${sympyPolynomial(remainder)})`}</pre>
            </div>}</Given>
        <p>{digital ? 'Use both entries returned by the command to construct the requested form.' : 'Find the quotient and remainder using polynomial division.'} Verify the division identity and the remainder degree.</p>
        {answer && <Answer>
            {!digital && <table className="w-full border-collapse text-left text-base">
                <thead><tr><th>Quotient term</th><th>Subtract from the current polynomial</th><th>Remaining</th></tr></thead>
                <tbody>{data.steps.map((step, index) => <tr key={index} className="border-t border-emerald-200">
                    <td className="py-1 pr-3"><Poly p={step.quotientTerm}/></td>
                    <td>(<Poly p={step.before}/>) − (<Poly p={step.subtrahend}/>)</td><td><Poly p={step.after}/></td>
                </tr>)}</tbody></table>}
            <p className="font-serif text-2xl"><strong><Poly p={quotient}/>{!zero(remainder) && <> + <Fraction numerator={remainder} denominator={divisor}/></>}</strong></p>
            <p>Check: (<Poly p={divisor}/>) (<Poly p={quotient}/>) + (<Poly p={remainder}/>) = <Poly p={dividend}/>.
                {' '}{zero(remainder) ? 'The remainder is zero.' : <>The remainder degree {remainder.length - 1} is below the divisor degree {divisor.length - 1}.</>}</p>
            <p>The original denominator factors as {leading !== 1 && leading}{data.roots.map(root => <span key={root.value}>(<Linear a={root.value}/>){root.multiplicity > 1 && <sup>{root.multiplicity}</sup>}</span>)}.
                {' '}Its domain is all real x with <strong>{data.roots.map(root => `x ≠ ${signedInteger(root.value)}`).join(' and ')}</strong>.</p>
        </Answer>}
    </PolynomialCard>;
}
