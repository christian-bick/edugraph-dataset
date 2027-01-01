import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {StatisticalCategoryId, StatisticalGraphProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {categoryLabel, validateStatisticalGraph} from '../helpers.ts';
import {type DisplayFormat, DisplayPreview, formatDetails} from './display.tsx';
import {type DigitalFrequencyDisplayViewConfig, DigitalFrequencyDisplayViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'digital-frequency-display';
const completedHeadings = ['Item type', 'Number of items'] as const;
const emptyHeadings = ['First label', 'Second label'] as const;

interface EditorProps {
    data: StatisticalGraphProblem;
    format: DisplayFormat;
    requested: readonly StatisticalCategoryId[];
    isSolutionView: boolean;
}

function FrequencyEditor({data, format, requested, isSolutionView}: EditorProps) {
    const {name, labelNames} = formatDetails[format];
    const rows = isSolutionView ? data.categories.filter(({id}) => requested.includes(id)) : [];
    const headings = isSolutionView ? completedHeadings : emptyHeadings;

    return <main className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 sm:p-5">
        <h1 className="text-xl font-semibold">Frequency display editor</h1>
        <p className="mt-1 mb-4">
            Make a {name.toLowerCase()} for {requested.map(id => categoryLabel(id).toLowerCase()).join(' and ')}.
            Identify the source records and the labels you would use, then draw the display.
        </p>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <section className="rounded-lg border border-slate-200 bg-white p-3">
                <h2 className="mb-1 text-sm font-semibold">Source records</h2>
                <ul>
                    {data.categories.map(({id, count}) => {
                        const included = isSolutionView && requested.includes(id);
                        return <li key={id} data-selected={included}
                            className={`mb-1 flex items-center gap-2 rounded px-2 py-1 ${included ? 'bg-emerald-100' : 'bg-slate-50'}`}>
                            <span className="w-5 text-center" aria-label={included ? 'Selected' : undefined}>{included ? '✓' : ''}</span>
                            <span>{categoryLabel(id)}</span><span className="ml-auto tabular-nums">{count}</span>
                        </li>;
                    })}
                </ul>
                <dl className="mt-2 grid gap-2">
                    {labelNames.map((name, index) => <div key={name}>
                        <dt className="text-sm font-medium">{name}</dt>
                        <dd className="mt-0.5 min-h-8 rounded border border-slate-400 px-2 py-1" data-role="display-label">
                            {isSolutionView ? headings[index] : '—'}
                        </dd>
                    </div>)}
                </dl>
            </section>
            <section aria-label={`${name} preview`} className="rounded-lg border border-slate-200 bg-white p-3">
                <h2 className="mb-3 text-sm font-semibold">{name} preview</h2>
                <DisplayPreview format={format} rows={rows} headings={headings} scale={data.scale} />
            </section>
        </div>
    </main>;
}

export function DigitalFrequencyDisplayCore({payload, config}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
    config: DigitalFrequencyDisplayViewConfig;
}) {
    const {data} = payload.problem;
    validateStatisticalGraph(data, VIEW_ID);
    const {format, omittedCategoryIndex} = config;
    if (!format || !Object.hasOwn(formatDetails, format) || omittedCategoryIndex === undefined
        || ![0, 1, 2].includes(omittedCategoryIndex)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a supported display and a source record to omit.');
    }
    const requested = data.categories.filter((_, index) => index !== omittedCategoryIndex).map(({id}) => id);
    return <FrequencyEditor data={data} format={format} requested={requested} isSolutionView={payload.isSolutionView} />;
}

export const DigitalFrequencyDisplay = withConfig(DigitalFrequencyDisplayViewSchema, DigitalFrequencyDisplayCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<DigitalFrequencyDisplay payload={payload} />);
    };
}
