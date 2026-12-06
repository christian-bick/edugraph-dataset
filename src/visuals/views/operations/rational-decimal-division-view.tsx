import type {RationalDecimalExpansionProblem, RationalDecimalTrace} from '../../../types/problems.ts';
import {DecimalDivisionGrid} from './decimal-standard-view.tsx';
import {RationalDecimalFraction, RationalDecimalNotation} from './rational-decimal-display.tsx';

function RationalDivisionQuestion({trace}: {trace: RationalDecimalTrace}) {
    return <div className="mt-4 rounded-2xl border-2 border-slate-200 bg-slate-50 p-4" data-role="rational-division-starter">
        <div className="mx-auto w-fit font-mono text-2xl font-semibold text-slate-900">
            <div className="ml-12 pb-1 pl-3" data-role="quotient-starter"><span>0.</span> <span className="text-slate-500">□ □ …</span></div>
            <div className="flex items-center">
                <span className="w-12 shrink-0 pr-2 text-right">{trace.fraction.denominator}</span>
                <span className="rounded-tl-md border-l-2 border-t-2 border-slate-700 px-3 py-1">{trace.sourceDigits.join('')}.000…</span>
            </div>
        </div>
        <div className="mx-auto mt-4 h-20 w-4/5 border-t border-dashed border-slate-300 pt-2 text-center text-sm text-slate-600">Show the division and remainders.</div>
    </div>;
}

function RationalDivisionSolution({trace}: {trace: RationalDecimalTrace}) {
    const {end} = trace;
    const repeatingFromColumn = end.kind === 'recurring' ? trace.decimalIndex + end.fractionalStart : undefined;
    return <>
        <DecimalDivisionGrid data={trace} divisor={trace.fraction.denominator} hasPoint quotientHasPoint
            repeatingFromColumn={repeatingFromColumn} trackRemainders />
        <p className="mt-3 text-center leading-snug" data-role="rational-division-stop">
            {end.kind === 'terminating' ? 'Remainder 0 ends the expansion. Any further digits are zero.'
                : <>Remainder {end.repeatedRemainder} repeats. The digits generated after its first occurrence repeat.</>}
        </p>
        <div className="mt-3 flex items-center justify-center gap-2 rounded-xl border-2 border-emerald-300 bg-emerald-50 px-3 py-2 font-mono text-xl font-bold text-emerald-900"
            data-role="rational-division-answer">
            <RationalDecimalFraction trace={trace} /> = <RationalDecimalNotation trace={trace} />
        </div>
    </>;
}

export function RationalDecimalDivisionBody({data, isSolutionView, seed}: {
    data: RationalDecimalExpansionProblem;
    isSolutionView: boolean;
    seed: number;
}) {
    const traces = seed % 2 === 0 ? [data.terminating, data.recurring] : [data.recurring, data.terminating];
    const signed = data.terminating.fraction.numerator < 0;
    return <main className="rounded-3xl border border-slate-200 bg-white p-5 text-slate-800 shadow-sm" style={{width: 1190, maxWidth: '96vw'}}>
        <h1 className="text-2xl font-semibold">Write each fraction as an exact decimal</h1>
        <p className="mt-2 leading-snug">
            Use long division until the remainder is 0 or a nonzero remainder repeats. Put a bar over any repeating digits.
            {signed && ' Divide the magnitudes, then restore the minus sign.'}
        </p>
        <div className="mt-4 grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
            {traces.map(trace => <section key={trace.fraction.denominator + '/' + trace.fraction.numerator}
                className="rounded-xl border border-slate-300 px-3 pb-3 pt-2 text-center" data-role="rational-division-case">
                <h2 className="inline-flex text-xl font-semibold"><RationalDecimalFraction trace={trace} /></h2>
                {isSolutionView ? <RationalDivisionSolution trace={trace} /> : <RationalDivisionQuestion trace={trace} />}
            </section>)}
        </div>
    </main>;
}
