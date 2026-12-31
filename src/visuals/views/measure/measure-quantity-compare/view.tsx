import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {MeasuredQuantity, MeasuredQuantityExercise, validateMeasuredQuantitySet} from '../measured-quantity-view.tsx';
import {type MeasureQuantityCompareViewConfig, MeasureQuantityCompareViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-quantity-compare';

export function MeasureQuantityCompareCore({payload}: {
    config: MeasureQuantityCompareViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    const {unit, values: [left, right]} = validateMeasuredQuantitySet(VIEW_ID, data);
    const relation = left === right ? '=' : left > right ? '>' : '<';

    return (
        <MeasuredQuantityExercise instruction={isSolutionView ? 'Compare the measurements' : 'Choose the sign (<, >, or =) for the box.'}>
            <div className="flex flex-wrap items-center justify-center gap-3 text-2xl font-bold" data-role="comparison">
                <span className="rounded-lg bg-slate-100 px-4 py-3"><MeasuredQuantity value={left} unit={unit} /></span>
                <span className={isSolutionView
                    ? 'min-w-12 rounded-lg border border-emerald-500 bg-emerald-50 p-2 text-center text-emerald-900'
                    : 'min-w-12 rounded-lg border border-slate-300 p-2 text-center text-slate-600'}
                    data-role="relation">{isSolutionView ? relation : '?'}</span>
                <span className="rounded-lg bg-slate-100 px-4 py-3"><MeasuredQuantity value={right} unit={unit} /></span>
            </div>
        </MeasuredQuantityExercise>
    );
}

export const MeasureQuantityCompare = withConfig(MeasureQuantityCompareViewSchema, MeasureQuantityCompareCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<MeasureQuantityCompare payload={payload} />);
    };
}
