import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {IrrationalBoundComparisonViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'irrational-bound-comparison';

export function IrrationalBoundComparison({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    const solution = payload.isSolutionView;
    if (data.kind !== 'irrational-comparison') throw new ViewValidationError(VIEW_ID, 'Expected two bounded irrational values.');
    const {left, right, order} = data;
    return <main className="w-[680px] max-w-[96vw] space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-5 text-lg">
        <h1 className="text-2xl font-semibold">Compare the square roots</h1>
        <p>Find rational bounds by squaring decimal candidates. Refine them until the order is clear.</p>
        <p className="text-3xl">√{left.radicand} <span className="inline-block w-10 border-b border-slate-400" /> √{right.radicand}</p>
        {solution && <div className="space-y-2 rounded border border-emerald-500 bg-white p-3 text-emerald-900">
            {[left, right].map(({radicand, bounds}) => <p key={radicand}>
                {bounds[2]!.lower.toFixed(2)}² &lt; {radicand} &lt; {bounds[2]!.upper.toFixed(2)}², so
                {' '}{bounds[2]!.lower.toFixed(2)} &lt; √{radicand} &lt; {bounds[2]!.upper.toFixed(2)}.
            </p>)}
            <p className="font-bold">The intervals are disjoint, so √{left.radicand} {order} √{right.radicand}.</p>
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
