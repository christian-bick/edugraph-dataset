import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRationalDecimalExpansionProblem} from '../../../../types/problem-guards/rational-decimal-expansion.ts';
import type {RationalDecimalTrace} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {RationalDecimalFraction, RationalDecimalNotation} from '../rational-decimal-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {RationalDecimalPeriodicityExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-decimal-periodicity-explanation';

function Trace({trace, solution}: {trace: RationalDecimalTrace; solution: boolean}) {
    const {steps, end} = trace;
    return <section className="space-y-2 rounded-lg border border-slate-300 bg-white p-3">
        <p className="text-xl"><RationalDecimalFraction trace={trace} /></p>
        <table className="w-full table-fixed text-center text-base tabular-nums">
            <tbody>
                <tr className="border-b border-slate-200">
                    <th scope="row" className="w-24 py-1 text-left">Digit</th>
                    {steps.map(({quotientDigit}, index) => <td key={index}>{quotientDigit}</td>)}
                </tr>
                <tr>
                    <th scope="row" className="py-1 text-left">Remainder</th>
                    {steps.map(({remainder}, index) => {
                        const highlighted = solution
                            && (index === steps.length - 1 || (end.kind === 'recurring' && index === end.fractionalStart));
                        return <td key={index} className={highlighted ? 'bg-emerald-100 font-bold text-emerald-900' : undefined}>
                            {remainder}
                        </td>;
                    })}
                </tr>
            </tbody>
        </table>
        {solution && <p className="font-semibold text-emerald-800"><RationalDecimalNotation trace={trace} /></p>}
    </section>;
}

export function RationalDecimalPeriodicityExplanation({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'base', 'terminating', 'recurring']);
    if (!isRationalDecimalExpansionProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one terminating and one recurring long-division trace.');
    }
    const solution = payload.isSolutionView;
    return <main className="w-[720px] max-w-[96vw] space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Why do rational decimals terminate or repeat?</h1>
        <p>The tables show base-ten division. The first column is the ones digit.
            {data.terminating.fraction.numerator < 0 && ' The tables show the division before restoring the minus sign.'}
            {' '}Use the remainders to explain why the result holds for any fraction with a positive denominator <i>b</i>.</p>
        <div className="grid gap-3 sm:grid-cols-2">
            <Trace trace={data.terminating} solution={solution} />
            <Trace trace={data.recurring} solution={solution} />
        </div>
        {solution && <ol className="list-decimal space-y-2 rounded-lg border border-emerald-600 bg-white py-3 pl-9 pr-3 text-emerald-950">
            <li>Each division step leaves a remainder from 0 to <i>b</i> − 1. There are only <i>b</i> possibilities.</li>
            <li>When the remainder reaches 0, each later digit is 0. The decimal terminates.</li>
            <li>If 0 never occurs, a nonzero remainder must recur. Bringing down another zero then gives
                the same next digit and remainder as before. The same block of digits repeats from that point.</li>
        </ol>}
    </main>;
}

const ConfiguredRationalDecimalPeriodicityExplanation = withConfig(RationalDecimalPeriodicityExplanationViewSchema, RationalDecimalPeriodicityExplanation);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ConfiguredRationalDecimalPeriodicityExplanation payload={payload} />);
        }
    };
}
