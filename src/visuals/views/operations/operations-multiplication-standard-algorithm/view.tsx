import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {formatMultiplicationNumeral, partialRowDigits, validateStandardMultiplication} from '../standard-multiplication-helpers.ts';
import {AlgorithmWork} from '../standard-multiplication-work.tsx';
import type {OperationsMultiplicationStandardAlgorithmViewConfig} from './spec.ts';
import {OperationsMultiplicationStandardAlgorithmViewSchema} from './spec.ts';
import {MultiplicationColumnCalculations} from '../standard-column-calculations.tsx';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-multiplication-standard-algorithm';

interface CoreProps {
    config: OperationsMultiplicationStandardAlgorithmViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}

export const OperationsMultiplicationStandardAlgorithmCore = ({payload}: CoreProps) => {
    const {problem, isSolutionView} = payload;
    const data = problem.data;
    validateStandardMultiplication(VIEW_ID, data);

    return <main className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-800 shadow-sm" style={{width: 780, maxWidth: '95vw'}}>
        <div className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">Standard multiplication algorithm</div>
        <h1 className="mt-2 text-xl font-bold text-slate-900">Multiply {formatMultiplicationNumeral(data.multiplicand)} × {formatMultiplicationNumeral(data.multiplier)}.</h1>
        <p className="mb-4 mt-2 text-sm text-slate-600">Work from right to left, recording every digit multiplication and carry. Align each partial product by the multiplier digit’s place, then record and add the unit counts in each column.</p>
        <AlgorithmWork data={data} isSolutionView={isSolutionView} />
        {isSolutionView && <MultiplicationColumnCalculations partialRows={data.partialRows} sumColumns={data.sumColumns}
            displayedRows={data.partialRows.map((_row, index) => partialRowDigits(data, index))} coefficient={false} />}
        <div className={`mt-4 rounded-xl border-2 px-5 py-3 text-center font-mono text-lg font-bold ${isSolutionView
            ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
            : 'border-dashed border-slate-300 bg-slate-50 text-slate-700'}`}>
            {formatMultiplicationNumeral(data.multiplicand)} × {formatMultiplicationNumeral(data.multiplier)} = {isSolutionView
                ? formatMultiplicationNumeral(data.product) : '___'}
        </div>
    </main>;
};

export const OperationsMultiplicationStandardAlgorithm = withConfig(
    OperationsMultiplicationStandardAlgorithmViewSchema,
    OperationsMultiplicationStandardAlgorithmCore
);

let root: ReturnType<typeof createRoot> | null = null;
window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    if (!root) root = createRoot(container);
    root.render(<OperationsMultiplicationStandardAlgorithm payload={payload} />);
};
