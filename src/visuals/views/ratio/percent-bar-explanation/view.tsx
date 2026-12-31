import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {isPercentQuantity, percentRationalText} from '../percent-quantity-presentation.ts';
import {PercentBarExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'percent-bar-explanation';

export function PercentBarExplanationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isPercentQuantity(data)) throw new ViewValidationError(VIEW_ID, 'Expected one reference and a mathematically consistent percentage comparison.');
    const {percent, whole, part} = data;
    const wholeText = percentRationalText(whole);
    const partText = percentRationalText(part);
    const span = Math.max(100, percent);
    const rows = [
        {label: 'Reference whole', amount: wholeText, mark: 100, color: 'bg-slate-400'},
        {label: 'Compared amount', amount: partText, mark: percent, color: 'bg-sky-600'}
    ];

    return (
        <main className="w-[680px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="mb-4 text-xl font-semibold">Use the bars to explain why {partText} is {percent}% of {wholeText}.</p>
            <figure aria-label="Reference whole and compared amount on the same percent scale" className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                {rows.map(({label, amount, mark, color}) => (
                    <div key={label} data-role="percent-bar-row" className="space-y-1">
                        <div className="flex justify-between gap-4 text-base font-semibold"><span>{label}: {amount}</span><span>{mark}%</span></div>
                        <div className="relative h-8 rounded-sm border-l-2 border-slate-700 bg-white">
                            <div className={`h-full rounded-r-sm ${color}`} data-role="scaled-bar" style={{width: `${mark / span * 100}%`}} />
                            {percent > 100 && <div className="absolute inset-y-0 border-l-2 border-dashed border-slate-700" style={{left: `${100 / span * 100}%`}} aria-hidden="true" />}
                        </div>
                    </div>
                ))}
            </figure>
            {isSolutionView && (
                <section className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-lg text-emerald-950" data-role="share-explanation">
                    <p>The reference whole {wholeText} corresponds to 100%. Scaling both amounts by the same factor makes the whole 100 and the compared amount {percent}.</p>
                    <p className="mt-2 text-xl font-bold">{partText} : {wholeText} = {percent} : 100, so {partText} is {percent}% of {wholeText}.</p>
                </section>
            )}
        </main>
    );
}

const PercentBarExplanation = withConfig(PercentBarExplanationViewSchema, PercentBarExplanationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<PercentBarExplanation payload={payload} />);
    };
}
