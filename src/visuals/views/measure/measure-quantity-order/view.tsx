import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {MeasuredQuantity, MeasuredQuantityExercise, validateMeasuredQuantitySet} from '../measured-quantity-view.tsx';
import {type MeasureQuantityOrderViewConfig, MeasureQuantityOrderViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-quantity-order';

export function MeasureQuantityOrderCore({config, payload}: {
    config: MeasureQuantityOrderViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    const {unit, values} = validateMeasuredQuantitySet(VIEW_ID, data);
    if (config.direction !== 'ascending' && config.direction !== 'descending') {
        throw new ViewValidationError(VIEW_ID, 'Expected an explicit ordering direction.');
    }

    const descending = config.direction === 'descending';
    const direction = descending ? 'greatest to least' : 'least to greatest';
    const distinct = [...new Set(values)];
    const ordered = [...distinct].sort((a, b) => descending ? b - a : a - b);
    const given = distinct.every((value, index) => value === ordered[index])
        ? [...distinct.slice(1), distinct[0]!]
        : distinct;

    return (
        <MeasuredQuantityExercise instruction={isSolutionView
            ? `Measurements from ${direction}`
            : `Arrange the measurements from ${direction}.`}>
            <ul className="flex flex-wrap items-center justify-center gap-3 text-xl font-bold" data-role="given-amounts" aria-label="Given measurements">
                {given.map(value => (
                    <li key={value} className="rounded-lg bg-slate-100 px-4 py-3"><MeasuredQuantity value={value} unit={unit} /></li>
                ))}
            </ul>
            {isSolutionView && (
                <ol className="flex flex-wrap items-center justify-center gap-3 rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-xl font-bold text-emerald-950"
                    data-role="ordered-amounts" aria-label={`Measurements from ${direction}`}>
                    {ordered.map(value => (
                        <li key={value} className="rounded-md bg-white px-3 py-2"><MeasuredQuantity value={value} unit={unit} /></li>
                    ))}
                </ol>
            )}
        </MeasuredQuantityExercise>
    );
}

export const MeasureQuantityOrder = withConfig(MeasureQuantityOrderViewSchema, MeasureQuantityOrderCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<MeasureQuantityOrder payload={payload} />);
    };
}
