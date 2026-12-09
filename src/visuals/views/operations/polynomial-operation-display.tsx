import {Fragment, type ReactNode} from 'react';
import type {PolynomialFactor, PolynomialFormsProblem} from '../../../types/polynomial-form-problems.ts';
import type {PolynomialCoefficients, PolynomialOperationProblem} from '../../../types/polynomial-operation-problems.ts';
import {factorCoefficients} from '../../../types/problem-guards/polynomial-forms.ts';
import {isPolynomialOperation} from '../../../types/problem-guards/polynomial-operation.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';

export function validatePolynomial(viewId: string, data: PolynomialOperationProblem) {
    validateProblemData(viewId, data, ['symbol', 'left', 'right', 'operation', 'result', 'integerExamples', 'integerResults']);
    if (!isPolynomialOperation(data)) throw new ViewValidationError(viewId, 'Expected valid coefficient vectors and exact polynomial and integer results.');
}

export const operationSign = {sum: '+', difference: '−', product: '·'} as const;
export const signedInteger = (n: number) => String(n).replace('-', '−');
export const factorText = (n: number) => n < 0 ? `(${signedInteger(n)})` : String(n);

export function Power({symbol, degree}: {symbol: string; degree: number}) {
    return degree === 0 ? <>1</> : <><i>{symbol}</i>{degree > 1 && <sup>{degree}</sup>}</>;
}

export function Polynomial({values, symbol}: {values: PolynomialCoefficients; symbol: string}) {
    const terms = values.map((coefficient, degree) => ({coefficient, degree})).filter(term => term.coefficient !== 0).reverse();
    if (!terms.length) return <>0</>;
    return <>{terms.map(({coefficient, degree}, index) => <Fragment key={degree}>
        {coefficient < 0 ? (index ? ' − ' : '−') : index ? ' + ' : ''}
        {degree === 0 || Math.abs(coefficient) !== 1 ? Math.abs(coefficient) : ''}
        {degree > 0 && <Power symbol={symbol} degree={degree}/>}
    </Fragment>)}</>;
}

function PolynomialFactorDisplay({factor, symbol}: {factor: PolynomialFactor; symbol: string}) {
    const bare = factor.kind === 'linear' && factor.root === 0;
    return <span>{!bare && '('}<Polynomial values={factorCoefficients(factor)} symbol={symbol}/>{!bare && ')'}
        {factor.multiplicity > 1 && <sup>{factor.multiplicity}</sup>}</span>;
}

export function FactoredPolynomialProduct({data}: {data: PolynomialFormsProblem}) {
    const c = data.leadingCoefficient;
    return <>{c === -1 ? '−' : c === 1 ? '' : signedInteger(c)}
        {data.factors.map((factor, index) => <PolynomialFactorDisplay key={index} symbol={data.symbol} factor={factor}/>)}</>;
}

export function GivenOperation({data, showResult = false}: {data: PolynomialOperationProblem; showResult?: boolean}) {
    return <span>(<Polynomial values={data.left} symbol={data.symbol}/>) {operationSign[data.operation]} (<Polynomial values={data.right} symbol={data.symbol}/>)
        {showResult && <> = <Polynomial values={data.result} symbol={data.symbol}/></>}</span>;
}

export function PolynomialCard({title, children}: {title: string; children: ReactNode}) {
    return <main className="w-[720px] max-w-[96vw] space-y-3 rounded-xl border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">{title}</h1>{children}
    </main>;
}
