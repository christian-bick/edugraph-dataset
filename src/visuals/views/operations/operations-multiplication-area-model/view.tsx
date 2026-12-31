import {createRoot} from 'react-dom/client';
import {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {MultiplicationPartialProductModel} from '../multiplication-partial-product-model.tsx';
import {validateAndPresentMultiDigitMultiplication} from '../multiplication-partial-products-presentation.ts';
import {
    OperationsMultiplicationAreaModelViewConfig,
    OperationsMultiplicationAreaModelViewSchema
} from './spec.ts';
import '../../../../tailwind.css';

interface CoreProps {
    config: OperationsMultiplicationAreaModelViewConfig;
    payload: ViewRenderPayload<'operations-multiplication-area-model'>;
}

const OperationsMultiplicationAreaModelCore = ({config: _config, payload}: CoreProps) => {
    const {problem, isSolutionView} = payload;
    const data = problem.data;
    const presentation = validateAndPresentMultiDigitMultiplication('operations-multiplication-area-model', data);

    return (
        <div className="w-[920px] rounded-2xl bg-white p-7 font-sans shadow-[0_10px_32px_rgba(15,23,42,0.08)]">
            <div className="text-center">
                <div className="text-sm font-bold uppercase tracking-[0.16em] text-indigo-700">
                    Place-value area model
                </div>
                <div className="mt-1 text-xl font-bold text-slate-800">{presentation.prompt}</div>
                <div className={`mx-auto mt-3 w-fit rounded-lg border-2 px-6 py-2 font-mono text-2xl font-bold ${isSolutionView ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-dashed border-slate-300 text-slate-700'}`}>
                    {isSolutionView ? presentation.solutionEquation : presentation.questionEquation}
                </div>
            </div>

            <MultiplicationPartialProductModel presentation={presentation} showProducts={isSolutionView} />

            {isSolutionView ? (
                <div className="mt-4 rounded-xl border-2 border-emerald-400 bg-emerald-50 px-5 py-4 text-center text-emerald-950">
                    <div className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                        Add all partial products
                    </div>
                    <div className="mt-1 font-mono text-lg font-bold">
                        {presentation.partialProductsSumEquation}
                    </div>
                    <div className="mt-2 text-sm font-semibold leading-relaxed text-emerald-900">
                        {presentation.explanation}
                    </div>
                </div>
            ) : (
                <div className="mt-4 rounded-xl border-2 border-dashed border-slate-300 px-5 py-3 text-center text-sm font-semibold text-slate-500">
                    Complete every place-value region, then add the partial products.
                </div>
            )}
        </div>
    );
};

export const OperationsMultiplicationAreaModel = withConfig(
    OperationsMultiplicationAreaModelViewSchema,
    OperationsMultiplicationAreaModelCore
);

let root: ReturnType<typeof createRoot> | null = null;

window.renderView = (payload: ViewRenderPayload<'operations-multiplication-area-model'>) => {
    const container = document.getElementById('view');
    if (container) {
        if (!root) root = createRoot(container);
        root.render(<OperationsMultiplicationAreaModel payload={payload} />);
    }
};
