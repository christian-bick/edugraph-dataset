import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExponentialFormInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'exponential-form-interpretation';
const intervals = {2: 'six-month period', 4: 'quarter', 12: 'month'} as const;

export function ExponentialFormInterpretation({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {quantity, start, givenFactor, periodsPerYear, givenPeriod} = payload.problem.data;
    const displayedFactor = (givenFactor.numerator / givenFactor.denominator).toFixed(2);
    const interval = intervals[periodsPerYear];
    const toWithinYear = givenPeriod === 'year';
    const original = <>{start}({displayedFactor})<sup>{toWithinYear ? 't' : `${periodsPerYear}t`}</sup></>;
    const newFactor = <>({displayedFactor})<sup>{toWithinYear ? `1/${periodsPerYear}` : periodsPerYear}</sup></>;
    return <main className="w-[660px] max-w-[96vw] space-y-4 rounded-lg border border-slate-200 bg-white p-5 text-lg">
        <h1 className="text-2xl font-semibold">Rewrite the exponential model</h1>
        <p>The function gives the {quantity} after <i>t</i> years, with <i>t</i> ≥ 0.
            There are {periodsPerYear} equal {interval}s in a year.</p>
        <p className="text-center text-3xl"><i>f</i>(<i>t</i>) = {original}</p>
        <p>Keep <i>t</i> in years. Use an exponent law to rewrite the function so it shows the exact factor for one
            {toWithinYear ? ` ${interval}. Write that factor using exponent 1/${periodsPerYear}.` : ' year.'}
            {' '}Explain what the factor tells you about the {quantity}.</p>
        {payload.isSolutionView && <div className="space-y-3 rounded border border-emerald-500 p-3">
            <p className="text-center text-2xl"><i>f</i>(<i>t</i>) = {original} = {start}[{newFactor}]<sup>
                {toWithinYear ? `${periodsPerYear}t` : 't'}</sup></p>
            <p>{toWithinYear
                ? `The outer exponent counts ${interval}s. The two exponents multiply to t, so the input and the model stay the same.`
                : `The exponent law groups ${periodsPerYear} interval factors into one yearly factor. The two exponents still multiply to ${periodsPerYear}t.`}</p>
            <p>Each {toWithinYear ? interval : 'year'} multiplies the {quantity} by {newFactor}.
                The model {givenFactor.numerator > givenFactor.denominator ? 'grows because the factor exceeds 1' : 'decays because the factor is between 0 and 1'}.</p>
        </div>}
    </main>;
}

const ConfiguredView = withConfig(ExponentialFormInterpretationViewSchema, ExponentialFormInterpretation);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ConfiguredView payload={payload} />);
        }
    };
}
