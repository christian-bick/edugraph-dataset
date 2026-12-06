import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {IrrationalExpressionEstimationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'irrational-expression-estimation';

export function IrrationalExpressionEstimation({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    const solution = payload.isSolutionView;
    if (data.kind !== 'irrational-expression') throw new ViewValidationError(VIEW_ID, 'Expected an arithmetic expression with an irrational input.');
    const {root, addend, lower, upper} = data;
    const expression = '√' + root.radicand + (addend < 0 ? ' − ' : ' + ') + Math.abs(addend);
    const bracket = root.bounds[2]!;
    return <main className="w-[660px] max-w-[96vw] space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-5 text-lg">
        <h1 className="text-2xl font-semibold">Estimate the expression</h1>
        <p>Bound the square root to hundredths and use the bounds to estimate the result.</p>
        <p className="text-3xl">{expression}</p>
        {solution && <div className="space-y-2 rounded border border-emerald-500 bg-white p-3 text-emerald-900">
            <p>{bracket.lower.toFixed(2)}² &lt; {root.radicand} &lt; {bracket.upper.toFixed(2)}², so
                {' '}{bracket.lower.toFixed(2)} &lt; √{root.radicand} &lt; {bracket.upper.toFixed(2)}.</p>
            <p>Apply the same addition or subtraction to both bounds.</p>
            <p>{lower.toFixed(2)} &lt; {expression} &lt; {upper.toFixed(2)}. The midpoint
                {' '}{((lower + upper) / 2).toFixed(3)} is within 0.005 of the exact result.</p>
        </div>}
    </main>;
}

const ConfiguredIrrationalExpressionEstimation = withConfig(IrrationalExpressionEstimationViewSchema, IrrationalExpressionEstimation);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ConfiguredIrrationalExpressionEstimation payload={payload} />);
        }
    };
}
