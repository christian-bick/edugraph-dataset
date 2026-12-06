import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {RadicalEquationSolutionNotationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'radical-equation-solution-notation';

export function RadicalEquationSolutionNotation({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    const solution = payload.isSolutionView;
    if (data.kind !== 'power-equation') throw new ViewValidationError(VIEW_ID, 'Expected a positive rational power equation.');
    const {index, numerator, denominator} = data;
    const radicand = denominator === 1 ? String(numerator) : numerator + '/' + denominator;
    return <main className="w-[660px] max-w-[96vw] space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-5 text-lg">
        <h1 className="text-2xl font-semibold">Write all real solutions</h1>
        <p>Use {index === 2 ? 'square' : 'cube'} root notation to express the solution set.</p>
        <p className="text-3xl"><i>x</i><sup>{index}</sup> = {radicand}</p>
        {solution && <div className="rounded border border-emerald-500 bg-white p-3 text-emerald-900">
            <p className="text-2xl"><i>x</i> = {index === 2 ? '±√' : '∛'}({radicand})</p>
            <p>{index === 2 ? 'The square-root symbol gives the nonnegative root. Its negative has the same square.'
                : 'Cubing is strictly increasing on the real numbers, so the positive cube root is the only solution.'}</p>
        </div>}
    </main>;
}

const ConfiguredRadicalEquationSolutionNotation = withConfig(RadicalEquationSolutionNotationViewSchema, RadicalEquationSolutionNotation);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ConfiguredRadicalEquationSolutionNotation payload={payload} />);
        }
    };
}
