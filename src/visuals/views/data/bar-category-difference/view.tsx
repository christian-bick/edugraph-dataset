import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {FrequencyBars} from '../frequency-bars.tsx';
import {categoryLabel, statisticalCategory, validateStatisticalGraph} from '../helpers.ts';
import {graphCategories} from '../statistical-graph-presentation.ts';
import {type BarCategoryDifferenceViewConfig, BarCategoryDifferenceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'bar-category-difference';

export function BarCategoryDifferenceCore({config, payload}: {
    config: BarCategoryDifferenceViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, seed, isSolutionView} = payload;
    validateStatisticalGraph(data, VIEW_ID);
    if (config.axisStep !== data.scale || data.operation !== 'subtraction' || data.operandCategoryIds?.length !== 2) {
        throw new ViewValidationError(VIEW_ID, 'Expected one subtraction of two frequencies at the given axis step.');
    }
    const [more, fewer] = data.operandCategoryIds.map(id => statisticalCategory(data, id));

    return (
        <main className="w-[680px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="mb-4 text-xl font-semibold">How many more {categoryLabel(more.id).toLowerCase()} than {categoryLabel(fewer.id).toLowerCase()} are shown?</p>
            <FrequencyBars categories={graphCategories(data, seed)} step={config.axisStep}
                readCounts={isSolutionView ? new Set(data.operandCategoryIds) : undefined} />
            {isSolutionView ? (
                <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-lg font-semibold text-emerald-950" data-role="difference-equation">
                    {more.count} − {fewer.count} = {data.answer}. The difference is {data.answer} items.
                </p>
            ) : <p className="mt-4 text-lg">Read the two bar heights using the scale, then find the difference.</p>}
        </main>
    );
}

const BarCategoryDifference = withConfig(BarCategoryDifferenceViewSchema, BarCategoryDifferenceCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<BarCategoryDifference payload={payload} />);
    };
}
