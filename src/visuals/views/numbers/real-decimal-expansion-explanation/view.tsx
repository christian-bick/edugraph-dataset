import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {RealDecimalExpansionExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'real-decimal-expansion-explanation';

export function RealDecimalExpansionExplanation({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    const solution = payload.isSolutionView;
    if (data.kind !== 'real-decimal-intervals') {
        throw new ViewValidationError(VIEW_ID, 'Expected nested decimal intervals about a real value.');
    }
    return <main className="w-[670px] max-w-[96vw] space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">How do intervals give a decimal expansion?</h1>
        <p>Here are successive intervals for the magnitude of <i>x</i> = −({data.value}).
            Explain how selecting the next interval gives a decimal digit. Include the sign of <i>x</i> and
            explain what happens at 0, an exact left endpoint.</p>
        <table className="w-full rounded-lg border border-slate-300 bg-white text-left tabular-nums">
            <thead><tr className="border-b border-slate-300"><th className="p-2">Place</th><th className="p-2">Interval</th>
                {solution && <th className="p-2">Next digit</th>}</tr></thead>
            <tbody>{data.intervals.map(({lower,upper,digit}, index) => <tr key={lower}>
                <th scope="row" className="p-2 font-normal">{['Tenths', 'Hundredths', 'Thousandths'][index]}</th>
                <td className="p-2">{lower} ≤ |<i>x</i>| &lt; {upper}</td>
                {solution && <td className="p-2 font-semibold text-emerald-800">{digit}</td>}
            </tr>)}</tbody>
        </table>
        {solution && <div className="rounded-lg border border-emerald-600 bg-white p-3 text-emerald-950">
            <p>Take the whole-number part of the magnitude. Split its unit interval into ten equal pieces. The
                piece containing the value gives its tenths digit. Repeat inside each chosen piece for
                the next digit. Every real magnitude belongs to exactly one piece at each step when
                the left endpoint is included. The widths tend to zero. A value on the left endpoint
                then has only zeros to follow, as in 0 = 0.000…. Keep the minus sign for negative values.</p>
            {data.representation === 'fraction' && <p className="mt-2" data-role="decimal-remainders">
                In long division of the magnitude, the remainders after the whole-number place and the
                first three decimal places are {data.division.remainders.join(', ')}.
                {data.division.end.kind === 'terminating'
                    ? ' The remainder reaches zero, so this nonzero magnitude sits at a left endpoint from that place onward.'
                    : ' The remainder ' + data.division.end.repeatedRemainder + ' recurs. From that remainder, long division repeats the same block of '
                        + data.division.end.cycleLength + (data.division.end.cycleLength === 1 ? ' digit.' : ' digits.')}
            </p>}
        </div>}
    </main>;
}

const ConfiguredRealDecimalExpansionExplanation = withConfig(RealDecimalExpansionExplanationViewSchema, RealDecimalExpansionExplanation);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ConfiguredRealDecimalExpansionExplanation payload={payload} />);
        }
    };
}
