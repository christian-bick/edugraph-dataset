import {createRoot} from 'react-dom/client';
import type {BoundedIrrationalExpression} from '../../../../types/real-number-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {IrrationalBoundComparisonViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'irrational-bound-comparison';

function irrationalText({root, addend}: BoundedIrrationalExpression) {
    return addend === 0 ? `√${root.radicand}` : `√${root.radicand} + ${addend}`;
}

function IntervalWork({value}: {value: BoundedIrrationalExpression}) {
    const {root: {radicand, bounds}, addend} = value;
    const {lower, upper} = bounds[2]!;
    return <p>
        {lower.toFixed(2)}² &lt; {radicand} &lt; {upper.toFixed(2)}², so
        {' '}{lower.toFixed(2)} &lt; √{radicand} &lt; {upper.toFixed(2)}.
        {addend !== 0 && <>
            {' '}Adding {addend} gives {(lower + addend).toFixed(2)} &lt; {irrationalText(value)} &lt; {(upper + addend).toFixed(2)}.
        </>}
    </p>;
}

export function IrrationalBoundComparison({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    const solution = payload.isSolutionView;
    if (data.kind !== 'irrational-comparison') throw new ViewValidationError(VIEW_ID, 'Expected two bounded irrational values.');
    const {left, right, order} = data;
    return <main className="w-[680px] max-w-[96vw] space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-5 text-lg">
        <h1 className="text-2xl font-semibold">Compare the values</h1>
        <p>Use rational bounds for each square root. Refine the bounds until you can order the two expressions.</p>
        <p className="text-3xl">{irrationalText(left)} <span className="inline-block w-10 border-b border-slate-400" /> {irrationalText(right)}</p>
        {solution && <div className="space-y-2 rounded border border-emerald-500 bg-white p-3 text-emerald-900">
            <IntervalWork value={left} />
            <IntervalWork value={right} />
            <p className="font-bold">The intervals are disjoint, so {irrationalText(left)} {order} {irrationalText(right)}.</p>
        </div>}
    </main>;
}

const ConfiguredIrrationalBoundComparison = withConfig(IrrationalBoundComparisonViewSchema, IrrationalBoundComparison);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ConfiguredIrrationalBoundComparison payload={payload} />);
        }
    };
}
