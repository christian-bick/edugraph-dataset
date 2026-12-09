import {Fragment, type ReactNode} from 'react';
import type {PolynomialCoefficients} from '../../../types/polynomial-operation-problems.ts';
import type {OriginalDomain, RadicalEquationData, RestrictedDomainEquationProblem, RestrictedEquation} from '../../../types/restricted-domain-equation-problems.ts';
import {isRestrictedDomainEquation} from '../../../types/problem-guards/restricted-domain-equation.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {Polynomial, PolynomialCard, signedInteger} from './polynomial-operation-display.tsx';

type Props = {data: RestrictedDomainEquationProblem; answer: boolean};
const poly = (values: PolynomialCoefficients) => <Polynomial values={values} symbol="x"/>;
const n = signedInteger;
const indices = {2: '√', 3: '∛', 4: '∜'} as const;
const binomial = (root: number) => root === 0 ? 'x' : root < 0 ? `x + ${-root}` : `x − ${root}`;
const offset = (constant: number) => constant === 0 ? '' : constant > 0 ? ` + ${constant}` : ` − ${-constant}`;
const resultSet = (solutions: readonly number[]) => solutions.length ? `{ ${solutions.map(n).join(', ')} }` : '∅';
const fraction = (a: ReactNode, b: ReactNode) => <span className="mx-1 inline-flex flex-col items-center align-middle font-serif leading-tight">
    <span className="w-full border-b border-current px-1 pb-0.5 text-center">{a}</span><span className="px-1">{b}</span></span>;

function validate(id: string, data: RestrictedDomainEquationProblem) {
    validateProblemData(id, data, ['solve', 'construction', 'upstreamTrip']);
    if (!isRestrictedDomainEquation(data)) throw new ViewValidationError(id, 'The domain, transformed equation, candidate checks and complete solution set must agree.');
}

function radical(equation: RadicalEquationData) {
    return <span className="whitespace-nowrap">{indices[equation.index]}<span className="border-t border-current px-0.5">{poly(equation.radicand)}</span></span>;
}

function Original({equation: e}: {equation: RestrictedEquation}) {
    if (e.kind === 'rational') return <>{fraction(poly(e.leftNumerator), binomial(e.pole))} = {e.sharedDenominator
        ? fraction(poly(e.rightNumerator), binomial(e.pole)) : poly(e.rightNumerator)}</>;
    return <>{radical(e)}{offset(e.shift)} = {poly(e.originalRight)}</>;
}

function Domain({domain}: {domain: OriginalDomain}) {
    if (domain.kind === 'all-real') return <>every real x</>;
    if (domain.kind === 'exclude') return <>all real x except {n(domain.input)}</>;
    return <>x {domain.kind === 'at-least' ? '≥' : '≤'} {n(domain.numerator)}{domain.denominator > 1 && <>/{domain.denominator}</>}</>;
}

function Transformed({equation: e}: {equation: RestrictedEquation}) {
    const rootCount = e.rootsWithMultiplicity.length;
    return <div className="space-y-1">
        {e.kind === 'rational' ? <p>For x ≠ {n(e.pole)}, multiply both sides by {binomial(e.pole)}.
            {' '}This gives {poly(e.leftNumerator)} = {poly(e.clearedRight)}.</p> : <>
            <p>Isolate the radical: {radical(e)} = {poly(e.isolatedRight)}. {e.index === 3
                ? 'A cube root admits either sign.' : <>A principal even root is nonnegative, so {poly(e.isolatedRight)} ≥ 0 is required.</>}</p>
            <p>{e.index === 2 ? 'Square both sides' : e.index === 3 ? 'Cube both sides' : 'Raise both sides to the fourth power'}:
                {' '}{poly(e.radicand)} = ({poly(e.isolatedRight)})<sup>{e.index}</sup> = {poly(e.poweredRight)}.</p></>}
        <p>Collect terms: {poly(e.transformed)} = 0. {rootCount === 2 && <>Factoring gives {' '}
            {e.transformed.at(-1) !== 1 && n(e.transformed.at(-1)!)}{e.rootsWithMultiplicity.map((root, i) =>
                <Fragment key={i}>({binomial(root)})</Fragment>)} = 0. </>}
            Candidate{e.checks.length === 1 ? '' : 's'}: {e.checks.map(c => n(c.input)).join(', ')}.</p>
    </div>;
}

function OriginalChecks({equation: e}: {equation: RestrictedEquation}) {
    return <div>{e.kind === 'rational' ? e.checks.map(c => <p key={c.input}>At x = {n(c.input)}: {fraction(n(c.leftNumerator), n(c.leftDenominator))}
        {c.leftDenominator === 0 ? <> is undefined; exclude this input.</> : <> = {c.rightDenominator === 1 ? n(c.rightNumerator)
            : fraction(n(c.rightNumerator), n(c.rightDenominator))}. Keep it.</>}</p>)
        : e.checks.map(c => <p key={c.input}>At x = {n(c.input)}: {indices[e.index]}({n(c.radicand)}){offset(e.shift)} = {n(c.originalLeft)}
            {c.accepted ? ' = ' : ' ≠ '}{n(c.originalRight)}. {c.accepted ? 'Keep it.' : 'Reject it.'}</p>)}</div>;
}

const Answer = ({children}: {children: ReactNode}) => <section className="space-y-2 rounded-lg border border-emerald-500 bg-emerald-50 p-4 text-emerald-950">{children}</section>;
export function RestrictedEquationSolve({data, answer}: Props) {
    validate('restricted-equation-solve', data);
    const e = data.solve;
    return <PolynomialCard title="Find all real solutions.">
        <div className="rounded-lg bg-slate-100 p-4 text-2xl"><Original equation={e}/></div>
        <p>State the original domain. {e.kind === 'rational' ? 'Clear the denominators' : e.index === 2
            ? 'Isolate the radical and square both sides' : 'Isolate the radical and solve'}. Check every candidate in the original equation.</p>
        {answer && <Answer><p><strong>Original domain:</strong> <Domain domain={e.domain}/>.
            {e.kind === 'radical' && e.index !== 3 && <> The radicand {poly(e.radicand)} must be nonnegative.</>}</p>
            <Transformed equation={e}/><OriginalChecks equation={e}/>
            <p><strong>Solution set: {resultSet(e.solutions)}</strong></p></Answer>}
    </PolynomialCard>;
}

export function ExtraneousSolutionExample({data, answer}: Props) {
    validate('extraneous-solution-example', data);
    const {equation: e, extraneousInput} = data.construction;
    return <PolynomialCard title="Construct an equation with an extraneous solution.">
        <p>{e.kind === 'rational' ? <>Use {binomial(e.pole)} in both denominators. Put {poly(e.rightNumerator)} in one numerator and choose the other.</>
            : <>Use a square root of a linear expression with x-coefficient {n(e.radicand[1]!)}. Make the other side {poly(e.isolatedRight)} after isolating the radical.</>}</p>
        <p>Write your original equation and the equation obtained by {e.kind === 'rational' ? 'clearing its denominators' : 'squaring both sides'}.
            Give a value that satisfies the transformed equation, and explain precisely why it fails the original.</p>
        {answer && <Answer><p>One possible equation:</p><p className="text-xl"><Original equation={e}/></p>
            <Transformed equation={e}/>
            <p>At x = {n(extraneousInput)}, the transformed polynomial equals 0.</p>
            <OriginalChecks equation={e}/>
            <p>{e.kind === 'rational' ? <>The original denominator vanishes at {n(extraneousInput)}. The cleared equation admits that input only when we drop the original restriction.</>
                : <>Squaring erases the sign of the isolated right side. At {n(extraneousInput)} it is negative, while the principal square root is nonnegative.</>}</p>
        </Answer>}
    </PolynomialCard>;
}
