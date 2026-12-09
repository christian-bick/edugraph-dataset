import type {BinomialExpansionProblem} from '../../../types/problems.ts';
import {isBinomialExpansion} from '../../../types/problem-guards/binomial-expansion.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {Power} from './polynomial-operation-display.tsx';

export function validateBinomial(viewId: string, data: BinomialExpansionProblem) {
    validateProblemData(viewId, data, ['power', 'first', 'second', 'terms']);
    if (!isBinomialExpansion(data)) throw new ViewValidationError(viewId, 'Expected one exact binomial coefficient and a complementary exponent pair at every index.');
}

export function BinomialPower({data}: {data: BinomialExpansionProblem}) {
    return <span>({data.first.coefficient < 0 ? '−' : ''}{Math.abs(data.first.coefficient) === 1 ? '' : Math.abs(data.first.coefficient)}<i>{data.first.symbol}</i>
        {data.second.coefficient < 0 ? ' − ' : ' + '}{Math.abs(data.second.coefficient) === 1 ? '' : Math.abs(data.second.coefficient)}
        <i>{data.second.symbol}</i>)<sup>{data.power}</sup></span>;
}

export function BinomialTerm({data, index, first = true}: {data: BinomialExpansionProblem; index: number; first?: boolean}) {
    const term = data.terms[index]!;
    const sign = term.coefficient < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + ');
    const coefficient = Math.abs(term.coefficient);
    return <>{sign}{coefficient === 1 ? '' : coefficient}
        {term.firstExponent > 0 && <Power symbol={data.first.symbol} degree={term.firstExponent}/>}
        {term.secondExponent > 0 && <Power symbol={data.second.symbol} degree={term.secondExponent}/>}</>;
}

export function ExpandedBinomial({data}: {data: BinomialExpansionProblem}) {
    return <span>{data.terms.map(term =>
        <BinomialTerm key={term.index} data={data} index={term.index} first={term.index === 0}/>)}</span>;
}

export function Choose({n, k}: {n: string | number; k: string | number}) {
    return <span className="inline-flex items-center align-middle leading-none" aria-label={`${n} choose ${k}`}>
        <span className="text-[1.7em] font-light">(</span>
        <span className="inline-flex flex-col items-center text-[0.8em]"><span>{n}</span><span>{k}</span></span>
        <span className="text-[1.7em] font-light">)</span>
    </span>;
}
