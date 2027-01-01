import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isProportionalDependencePair} from '../../../../types/problem-guards/proportional-dependence-pair.ts';
import type {ProportionalDependencePairProblem} from '../../../../types/proportional-dependence-pair.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ProportionalDependenceClassificationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'proportional-dependence-classification';

function DependencePanel({data, direct, solved}: {data: ProportionalDependencePairProblem; direct: boolean; solved: boolean}) {
    const rows = direct ? data.direct.rows : data.inverse.rows;
    const heading = direct ? 'Total cards' : 'Cards per packet';
    return (
        <section className="space-y-2 rounded-lg border border-sky-200 bg-sky-50 p-4">
            <p className="text-lg">{direct ? `Put ${data.direct.rate} cards in each packet.`
                : `Share ${data.inverse.product} cards equally among the packets.`}</p>
            <table className="w-full table-fixed border-collapse border border-slate-300 bg-white text-left tabular-nums" aria-label={`${heading} by number of packets`}>
                <thead className="bg-slate-100"><tr><th scope="col" className="border border-slate-300 px-2 py-1">Packets</th><th scope="col" className="border border-slate-300 px-2 py-1">{heading}</th></tr></thead>
                <tbody>{rows.map(([input, output], index) => <tr key={input}>
                    <th scope="row" className="h-9 border border-slate-300 px-2">{input}</th>
                    <td data-role="recorded-output" className={`border border-slate-300 px-2 ${solved && index > 0 ? 'bg-emerald-50 font-semibold text-emerald-950' : ''}`}>
                        {solved || index === 0 ? output : null}
                    </td>
                </tr>)}</tbody>
            </table>
            {solved && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-emerald-950" data-role="constant-relationship">
                <p className="font-bold">{direct ? 'Direct proportion' : 'Inverse proportion'}</p>
                <p>{direct ? 'Divide total cards by packets.' : 'Multiply packets by cards per packet.'}</p>
                <p>{rows.map(([input, output]) => direct ? `${output} ÷ ${input}` : `${input} × ${output}`).join(' = ')} = {direct ? data.direct.rate : data.inverse.product}</p>
            </div>}
        </section>
    );
}

export function ProportionalDependenceClassificationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    if (!isProportionalDependencePair(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one fixed-rate story and one fixed-product story.');
    }
    const inverseFirst = (seed & 1) === 1;
    return (
        <main className="w-[760px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="mb-4 text-xl font-semibold">Complete both tables. Name each relationship and use the numbers to show what stays constant.</p>
            <div className="grid grid-cols-2 items-start gap-4">
                <DependencePanel data={data} direct={!inverseFirst} solved={isSolutionView} />
                <DependencePanel data={data} direct={inverseFirst} solved={isSolutionView} />
            </div>
        </main>
    );
}

const ProportionalDependenceClassification = withConfig(ProportionalDependenceClassificationViewSchema, ProportionalDependenceClassificationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<ProportionalDependenceClassification payload={payload} />);
    };
}
