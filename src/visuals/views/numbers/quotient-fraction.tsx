import type {SignedRational} from '../../../types/problems.ts';
import {formatSignedRational} from './signed-meaning-helpers.ts';

export function quotientValueText(value: SignedRational): string {
    return formatSignedRational(value).replace(/^-/, '−');
}

/** Render the given integer ratio without changing the position of a written minus sign. */
export function QuotientFraction({numerator, denominator, outsideMinus = false}: {
    numerator: string | number;
    denominator: string | number;
    outsideMinus?: boolean;
}) {
    const written = (entry: string | number) => String(entry).replace(/^-/, '−');
    return <span className="inline-flex items-center gap-0.5 whitespace-nowrap align-middle" data-role="quotient-fraction">
        {outsideMinus && <span>−(</span>}
        <span className="inline-flex flex-col items-stretch text-center leading-tight">
            <span className="border-b border-current px-1.5 pb-0.5">{written(numerator)}</span>
            <span className="px-1.5 pt-0.5">{written(denominator)}</span>
        </span>
        {outsideMinus && <span>)</span>}
    </span>;
}
