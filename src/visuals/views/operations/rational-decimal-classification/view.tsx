import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRationalDecimalExpansionProblem} from '../../../../types/problem-guards/rational-decimal-expansion.ts';
import type {RationalDecimalTrace} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {RationalDecimalFraction, RationalDecimalNotation} from '../rational-decimal-display.tsx';
import {RationalDecimalClassificationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-decimal-classification';
const places = ['Ones', 'Tenths', 'Hundredths', 'Thousandths', 'Ten-thousandths'];
const placeName = (index: number) => places[index] ?? `Decimal place ${index}`;

function DecimalTraceCard({id, trace, isSolutionView}: {id: string; trace: RationalDecimalTrace; isSolutionView: boolean}) {
    const {end, steps} = trace;
    const last = steps.length - 1;
    return <section className="overflow-hidden rounded-lg border border-slate-300 bg-white" data-role="rational-decimal-classification-example">
        <h2 className="flex items-center gap-3 px-4 py-3 text-xl font-semibold">
            {id}. <RationalDecimalFraction trace={trace} />
        </h2>
        <table className="w-full text-left text-base">
            <thead className="border-y border-slate-200 bg-slate-100">
                <tr>
                    <th scope="col" className="px-3 py-2">Place</th>
                    <th scope="col" className="px-3 py-2 text-right">Digit</th>
                    <th scope="col" className="px-3 py-2 text-right">Remainder</th>
                </tr>
            </thead>
            <tbody>{steps.map(({quotientDigit, remainder}, index) => {
                const marked = isSolutionView && (index === last || (end.kind === 'recurring' && index === end.fractionalStart));
                return <tr key={index} data-role="rational-decimal-trace-step" className={
                    marked ? 'border-b border-emerald-200 bg-emerald-50 font-semibold tabular-nums' : 'border-b border-slate-100 tabular-nums'
                }>
                    <th scope="row" className="px-3 py-1.5 font-normal">{placeName(index)}</th>
                    <td className="px-3 py-1.5 text-right" data-role="rational-decimal-trace-digit">{quotientDigit}</td>
                    <td className="px-3 py-1.5 text-right" data-role={marked ? 'rational-decimal-marked-remainder' : 'rational-decimal-remainder'}>
                        {remainder}
                    </td>
                </tr>;
            })}</tbody>
        </table>
        {isSolutionView && <div className="space-y-2 px-4 py-3 text-base" data-role="rational-decimal-classification-answer">
            <p className="flex flex-wrap items-baseline justify-between gap-2 font-semibold">
                <span>{end.kind === 'terminating' ? 'Terminating' : 'Eventually repeating'}</span>
                <span className="text-xl"><RationalDecimalNotation trace={trace} /></span>
            </p>
            {end.kind === 'terminating'
                ? <p>The remainder first reaches 0 after the {placeName(last).toLowerCase()} digit, so the decimal ends there.</p>
                : <p>The remainder {end.repeatedRemainder} first appears after the {placeName(end.fractionalStart).toLowerCase()} digit
                    and returns after the {placeName(last).toLowerCase()} digit. The same remainder produces the same next digits.
                    The bar marks those repeating digits.</p>}
        </div>}
    </section>;
}

export function RationalDecimalClassificationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'base', 'terminating', 'recurring']);
    if (!isRationalDecimalExpansionProblem(data) || data.recurring.end.fractionalStart === 0) {
        throw new ViewValidationError(VIEW_ID, 'Expected valid terminating and recurring expansions with a nonrepeating prefix.');
    }

    const traces = payload.seed % 2 === 0 ? [data.terminating, data.recurring] : [data.recurring, data.terminating];
    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Classify the decimal expansions</h1>
        <p className="mt-4">Each table shows the digits and remainders from base-ten division.
            {data.terminating.fraction.numerator < 0 && ' The minus sign leaves these digits and remainders unchanged.'}
            {' '}Decide whether each decimal terminates or eventually repeats. Explain your choices using the remainders.</p>
        <div className="mt-4 grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
            {traces.map((trace, index) => <DecimalTraceCard key={index} id={index === 0 ? 'A' : 'B'}
                trace={trace} isSolutionView={payload.isSolutionView} />)}
        </div>
        {payload.isSolutionView && <p className="mt-4 rounded-lg border border-emerald-500 bg-white p-3" data-role="rational-decimal-general-rule">
            Every rational number has a decimal expansion that terminates or eventually repeats.
        </p>}
    </main>;
}

export const RationalDecimalClassification = withConfig(RationalDecimalClassificationViewSchema, RationalDecimalClassificationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<RationalDecimalClassification payload={payload} />);
        }
    };
}
