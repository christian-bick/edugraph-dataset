import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {StatisticalCategory, StatisticalGraphProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {FrequencyBars} from '../frequency-bars.tsx';
import {categoryLabel, categoryStyles, validateStatisticalGraph} from '../helpers.ts';
import {graphCategories} from '../statistical-graph-presentation.ts';
import {type CategoryConclusionViewConfig, CategoryConclusionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'category-conclusion';

function CountDisplay({categories, step, format}: {
    categories: readonly StatisticalCategory[];
    step: StatisticalGraphProblem['scale'];
    format: NonNullable<CategoryConclusionViewConfig['format']>;
}) {
    if (format === 'bars') return <FrequencyBars categories={categories} step={step} />;
    if (format === 'pictures') return (
        <figure className="space-y-2" aria-label="Picture graph of the recorded items">
            <figcaption className="text-base font-semibold">Each symbol represents {step === 1 ? 'one item' : `${step} items`}.</figcaption>
            {categories.map(({id, count}) => (
                <div key={id} className="flex min-h-11 items-center gap-3 border-b border-slate-200">
                    <span className="w-24 font-semibold">{categoryLabel(id)}</span>
                    {Array.from({length: count / step}, (_, index) => <span key={index} data-role="picture" className={`size-5 ${categoryStyles[id].marker}`} />)}
                </div>
            ))}
        </figure>
    );
    return (
        <table aria-label="Recorded item counts" className="w-full table-fixed border-collapse border border-slate-300 text-left text-lg">
            <thead className="bg-slate-100"><tr><th scope="col" className="border border-slate-300 p-2">Item</th><th scope="col" className="border border-slate-300 p-2">Number recorded</th></tr></thead>
            <tbody>{categories.map(({id, count}) => (
                <tr key={id}><th scope="row" className="border border-slate-300 p-2">{categoryLabel(id)}</th><td className="border border-slate-300 p-2 tabular-nums">{count}</td></tr>
            ))}</tbody>
        </table>
    );
}

export function CategoryConclusionCore({config, payload}: {
    config: CategoryConclusionViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, seed, isSolutionView} = payload;
    validateStatisticalGraph(data, VIEW_ID);
    if (!config.format || new Set(data.categories.map(({count}) => count)).size !== data.categories.length) {
        throw new ViewValidationError(VIEW_ID, 'Expected a display format and distinct category counts.');
    }
    const categories = graphCategories(data, seed);
    const [most, ...others] = [...categories].sort((left, right) => right.count - left.count);
    const name = (category: StatisticalCategory) => categoryLabel(category.id).toLowerCase();

    return (
        <main className="w-[680px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="text-xl">A class recorded the items it collected for a school sale.</p>
            <p className="mb-4 mt-2 text-lg font-semibold">Which item was most common in this collection? Use the recorded counts to explain.</p>
            <CountDisplay categories={categories} step={data.scale} format={config.format} />
            {isSolutionView && (
                <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-lg leading-relaxed text-emerald-950" data-role="context-conclusion">
                    In this class’s collection, {name(most)} were most common. There were {most.count} {name(most)}, compared with {others.map(item => `${item.count} ${name(item)}`).join(' and ')}.
                </p>
            )}
        </main>
    );
}

const CategoryConclusion = withConfig(CategoryConclusionViewSchema, CategoryConclusionCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<CategoryConclusion payload={payload} />);
    };
}
