import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {PerfectPowerRootEvaluationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'perfect-power-root-evaluation';

export function PerfectPowerRootEvaluation({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    const solution = payload.isSolutionView;
    if (data.kind !== 'perfect-power-root') throw new ViewValidationError(VIEW_ID, 'Expected an integer perfect power.');
    const {index, radicand, value} = data;
    const expression = (index === 2 ? '√' : '∛') + '(' + radicand + ')';
    return <main className="w-[660px] max-w-[96vw] space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-5 text-lg">
        <h1 className="text-2xl font-semibold">Evaluate the radical</h1>
        <p className="text-3xl">{expression}</p>
        {solution && <div className="rounded border border-emerald-500 bg-white p-3 text-emerald-900">
            <p className="text-2xl">{expression} = {value}</p>
            <p>Check: ({value})<sup>{index}</sup> = {radicand}.{index === 2 && ' The square root is nonnegative.'}</p>
        </div>}
    </main>;
}

const ConfiguredPerfectPowerRootEvaluation = withConfig(PerfectPowerRootEvaluationViewSchema, PerfectPowerRootEvaluation);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ConfiguredPerfectPowerRootEvaluation payload={payload} />);
        }
    };
}
