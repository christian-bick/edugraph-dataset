import {Fragment, type ReactNode} from 'react';
import {isElementaryPrimitiveProblem} from '../../../types/elementary-primitive-problems.ts';
import type {AlgebraicScalar} from '../../../types/problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {Power, signedInteger} from './polynomial-operation-display.tsx';

export function requireElementaryPrimitive(viewId: string, value: unknown) {
    if (!isElementaryPrimitiveProblem(value)) throw new ViewValidationError(viewId, 'Expected a mathematically verified primitive.');
    return value;
}

export function RationalCoefficient({value}: {value: AlgebraicScalar}) {
    if (value.denominator === 1) return <>{signedInteger(value.numerator)}</>;
    return <span className="inline-flex items-center">
        {value.numerator < 0 && '−'}
        <span className="inline-flex flex-col items-center px-0.5 align-middle text-[0.8em] leading-none">
            <span className="w-full border-b border-current px-0.5 text-center">{Math.abs(value.numerator)}</span>
            <span className="px-0.5">{value.denominator}</span>
        </span>
    </span>;
}

export function PrimitivePolynomial({values}: {values: readonly AlgebraicScalar[]}) {
    const terms = values.map((value, degree) => ({value, degree})).filter(({value}) => value.numerator !== 0).reverse();
    if (!terms.length) return <>0</>;
    return <>{terms.map(({value, degree}, index) => {
        const magnitude = Math.abs(value.numerator);
        return <Fragment key={degree}>
            {value.numerator < 0 ? (index ? ' − ' : '−') : index ? ' + ' : ''}
            {(degree === 0 || magnitude !== value.denominator) && <RationalCoefficient value={{numerator: magnitude, denominator: value.denominator}} />}
            {degree > 0 && <Power symbol="x" degree={degree} />}
        </Fragment>;
    })}</>;
}

export function IntegralNotation({from, to, children}: {from: number; to: number; children: ReactNode}) {
    return <><span className="mr-1 inline-flex items-center align-middle">
        <span className="text-[1.65em] leading-none">∫</span>
        <span className="inline-flex flex-col text-[0.54em] leading-tight"><span>{signedInteger(to)}</span><span>{signedInteger(from)}</span></span>
    </span><span>{children} d<i>x</i></span></>;
}
