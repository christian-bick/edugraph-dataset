import {Fragment} from 'react';
import type {PolynomialFormsProblem} from '../../../types/polynomial-form-problems.ts';
import {isPolynomialFormsProblem} from '../../../types/problem-guards/polynomial-forms.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {factorText, Polynomial, PolynomialCard, signedInteger} from './polynomial-operation-display.tsx';

type Props = {data: PolynomialFormsProblem; answer: boolean};

function validate(id: string, data: PolynomialFormsProblem) {
    validateProblemData(id, data, ['symbol', 'domain', 'coefficients', 'identity', 'structuralRewrite', 'integerConsequence']);
    if (!isPolynomialFormsProblem(data)) throw new ViewValidationError(id, 'Expected a verified polynomial identity and its integer consequence.');
}

function Identity({data}: {data: PolynomialFormsProblem}) {
    const {identity: {left, right}, symbol} = data;
    return <p className="rounded-lg bg-slate-50 p-4 text-center font-serif text-2xl">
        (<Polynomial values={left} symbol={symbol}/>)(<Polynomial values={right} symbol={symbol}/>)
        {' = '}<Polynomial values={data.coefficients} symbol={symbol}/>
    </p>;
}

export function PolynomialIdentityProof({data, answer}: Props) {
    validate('polynomial-identity-proof', data);
    const {symbol, identity: {partialProducts, right}} = data;
    return <PolynomialCard title="Prove the polynomial identity">
        <Identity data={data}/>
        <p>Start from the product and prove the equality for every real <i>{symbol}</i>.</p>
        {answer && <section data-role="proof" className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <p>Distribute each term of the first factor over the second.</p>
            <div className="space-y-1 font-serif text-xl">{partialProducts.map(({term, product}, i) =>
                <p key={i}>(<Polynomial values={term} symbol={symbol}/>)(<Polynomial values={right} symbol={symbol}/>)
                    {' = '}<Polynomial values={product} symbol={symbol}/></p>)}</div>
            <p>Collecting like powers gives</p>
            <p className="font-serif text-xl">{partialProducts.map(({product}, i) => <Fragment key={i}>
                {i > 0 && ' + '}<span className="inline-block">(<Polynomial values={product} symbol={symbol}/>)</span>
            </Fragment>)}{' = '}<Polynomial values={data.coefficients} symbol={symbol}/>.</p>
            <p>These equalities hold for every real <i>{symbol}</i>, which proves the identity.</p>
        </section>}
    </PolynomialCard>;
}

export function PolynomialIdentityConsequence({data, answer}: Props) {
    validate('polynomial-identity-consequence', data);
    const {symbol, identity: {left, right}, integerConsequence: {kind, specialization}} = data;
    const square = kind === 'perfect-square';
    const at = specialization ? '(' + signedInteger(specialization.input) + ')' : symbol;
    return <PolynomialCard title="Interpret the integer relationship">
        <Identity data={data}/>
        {specialization ? <p>Substitute <i>{symbol}</i> = {signedInteger(specialization.input)}.
            {square ? ' Which perfect square results, and which integer is squared?'
                : ' Which integer from the first factor divides the value on the right, and what is the quotient?'}
            {' '}Explain how the identity establishes the relationship.</p>
            : <p>{square ? <>Which expression must be a perfect square for every integer <i>{symbol}</i>, and why?</>
                : <>For integer <i>{symbol}</i> with <Polynomial values={left} symbol={symbol}/> ≠ 0, what does the identity
                    tell you about divisibility of the expression on the right by the first factor?</>}</p>}
        {answer && <section data-role="consequence" className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            {specialization && <p className="font-serif text-xl">
                (<Polynomial values={left} symbol={at}/>)(<Polynomial values={right} symbol={at}/>) = {factorText(specialization.left)} · {factorText(specialization.right)}
                {' = '}{signedInteger(specialization.value)}.</p>}
            {square ? <p>{specialization ? signedInteger(specialization.value) : <Polynomial values={data.coefficients} symbol={symbol}/>}
                {' is the square of '}{specialization ? signedInteger(specialization.left) : <Polynomial values={left} symbol={symbol}/>}.
                The two factors are equal and take integer values at integer inputs.</p>
                : <p>{specialization ? signedInteger(specialization.left) : <Polynomial values={left} symbol={symbol}/>}
                    {' divides '}{specialization ? signedInteger(specialization.value) : <Polynomial values={data.coefficients} symbol={symbol}/>}
                    {' with integer quotient '}{specialization ? signedInteger(specialization.right) : <Polynomial values={right} symbol={symbol}/>}.
                    The identity expresses the value as the product of those two integers.</p>}
        </section>}
    </PolynomialCard>;
}
