import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {MultiplicationPartialProductModel} from '../multiplication-partial-product-model.tsx';
import {validateAndPresentMultiDigitMultiplication} from '../multiplication-partial-products-presentation.ts';
import {
    type OperationsPartialProductsExplanationViewConfig,
    OperationsPartialProductsExplanationViewSchema
} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-partial-products-explanation';

interface CoreProps {
    config: OperationsPartialProductsExplanationViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}

export function OperationsPartialProductsExplanationCore({payload}: CoreProps) {
    const {problem: {data}, isSolutionView} = payload;
    const presentation = validateAndPresentMultiDigitMultiplication(VIEW_ID, data);
    if (presentation.partialProducts.length < 2) {
        throw new ViewValidationError(VIEW_ID, 'Expected a factor partition with at least two partial products.');
    }

    return (
        <div className="w-[920px] rounded-2xl bg-white p-7 font-sans shadow-[0_10px_32px_rgba(15,23,42,0.08)]">
            <div className="text-center">
                <h1 className="text-xl font-bold text-slate-800">
                    {isSolutionView
                        ? 'Why the partial products add up'
                        : 'Explain in words why adding the partial products gives the full product.'}
                </h1>
                <p className="mt-3 font-mono text-2xl font-bold text-indigo-900">{presentation.solutionEquation}</p>
            </div>

            <MultiplicationPartialProductModel presentation={presentation} showProducts emphasizeProducts={isSolutionView} />

            <p className="mt-4 text-center font-mono text-lg font-bold text-slate-800">
                {presentation.partialProductsSumEquation}
            </p>

            {isSolutionView && (
                <p className="mt-4 rounded-xl border-2 border-emerald-400 bg-emerald-50 px-5 py-4 text-base leading-relaxed text-emerald-950">
                    Splitting the factors divides the full rectangle into smaller regions. Each cell covers one pair
                    of row and column parts. The cells fill the rectangle with no gaps or overlaps, so adding each
                    cell’s product once gives the full product.
                </p>
            )}
        </div>
    );
}

export const OperationsPartialProductsExplanation = withConfig(
    OperationsPartialProductsExplanationViewSchema,
    OperationsPartialProductsExplanationCore
);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<OperationsPartialProductsExplanation payload={payload} />);
        }
    };
}
