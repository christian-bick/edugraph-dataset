import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {IrrationalNumberClassificationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'irrational-number-classification';

export function IrrationalNumberClassification({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    const solution = payload.isSolutionView;
    if (data.kind !== 'nonperiodic-decimal' && data.kind !== 'root-rationality') {
        throw new ViewValidationError(VIEW_ID, 'Expected an exact irrational-number witness.');
    }
    const showRoot = data.kind === 'root-rationality';
    return <main className="w-[660px] max-w-[96vw] space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Is this number rational or irrational?</h1>
        {showRoot
            ? <div className="rounded border border-slate-200 bg-white p-3 text-xl">
                {data.representation === 'radical' && <p>√{data.radicand}</p>}
                {data.representation === 'equation' && <p>The positive solution of <i>x</i>² = {data.radicand}</p>}
                {data.representation === 'diagonal' && <div className="flex items-center gap-6">
                    <svg width="124" height="124" viewBox="0 0 124 124" aria-label="Unit square with its diagonal">
                        <rect x="15" y="12" width="92" height="92" fill="white" stroke="#334155" strokeWidth="2" />
                        <path d="M15 104L107 12" stroke="#2563eb" strokeWidth="3" />
                        <text x="58" y="122" fontSize="15">1</text>
                    </svg>
                    <p>The diagonal has exact length √{data.radicand}.</p>
                </div>}
            </div>
            : <div className="space-y-2 rounded border border-slate-200 bg-white p-3">
                <p className="text-xl tabular-nums">0.{data.displayedDigits}…</p>
                <p>Between successive 1s, the number of zeros starts at {data.firstRunLength} and increases by one each time.</p>
            </div>}
        {solution && <div className="space-y-2 rounded-lg border border-emerald-500 bg-white p-3 text-emerald-950">
            <p className="font-bold">Irrational</p>
            {showRoot
                ? <p>If √2 equaled a reduced fraction <i>a</i>/<i>b</i>, then <i>a</i>² = 2<i>b</i>².
                    So <i>a</i> is even. Substituting <i>a</i> = 2<i>k</i> gives <i>b</i>² = 2<i>k</i>²,
                    so <i>b</i> is also even. That contradicts the fraction being reduced.</p>
                : <p>A repeating block containing a 1 would bound the distance between successive 1s.
                    Here the gaps grow without bound and 1s continue to occur. The decimal never becomes periodic,
                    so it cannot be written as an integer quotient.</p>}
        </div>}
    </main>;
}

const ConfiguredIrrationalNumberClassification = withConfig(IrrationalNumberClassificationViewSchema, IrrationalNumberClassification);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ConfiguredIrrationalNumberClassification payload={payload} />);
        }
    };
}
