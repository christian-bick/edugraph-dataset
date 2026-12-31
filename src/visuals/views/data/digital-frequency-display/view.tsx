import {useState} from 'react';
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
const labelOptions = ['Item type', 'Number of items', 'Record number'] as const;
const emptyHeadings = ['First label', 'Second label'] as const;

interface DisplayChoices {
    selected: readonly StatisticalCategoryId[];
    headings: readonly [string, string];
}

interface EditorProps {
    data: StatisticalGraphProblem;
    format: DisplayFormat;
    requested: readonly StatisticalCategoryId[];
    isSolutionView: boolean;
}

function FrequencyEditor({data, format, requested, isSolutionView}: EditorProps) {
    const targetChoices: DisplayChoices = {selected: requested, headings: [labelOptions[0], labelOptions[1]]};
    const [draft, setDraft] = useState<DisplayChoices>(isSolutionView ? targetChoices : {selected: [], headings: ['', '']});
    const [built, setBuilt] = useState<DisplayChoices | null>(isSolutionView ? targetChoices : null);
    const {name, labelNames} = formatDetails[format];
    const rows = built ? data.categories.filter(({id}) => built.selected.includes(id)) : [];
    const ready = draft.selected.length > 0 && draft.headings.every(Boolean);

    return <main className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900 sm:p-5">
        <h1 className="text-xl font-semibold">Frequency display editor</h1>
        <p className="mt-1 mb-4">
            Make a {name.toLowerCase()} for {requested.map(id => categoryLabel(id).toLowerCase()).join(' and ')}.
            Choose the records and label both parts of the display, then build it.
        </p>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <form className="rounded-lg border border-slate-200 bg-white p-3" onSubmit={event => {
                event.preventDefault();
                if (ready) setBuilt(draft);
            }}>
                <fieldset>
                    <legend className="mb-1 text-sm font-semibold">Source records</legend>
                    {data.categories.map(({id, count}) =>
                        <label key={id} className="mb-1 flex items-center gap-2 rounded bg-slate-50 px-2 py-1">
                            <input type="checkbox" checked={draft.selected.includes(id)} className="size-4 accent-indigo-700"
                                onChange={event => {
                                    const checked = event.currentTarget.checked;
                                    setDraft(previous => ({
                                        ...previous,
                                        selected: checked ? [...previous.selected, id] : previous.selected.filter(selected => selected !== id)
                                    }));
                                }} />
                            <span>{categoryLabel(id)}</span><span className="ml-auto tabular-nums">{count}</span>
                        </label>
                    )}
                </fieldset>
                <div className="mt-2 grid gap-2">
                    {labelNames.map((name, index) =>
                        <label key={name} className="block text-sm font-medium">
                            {name}
                            <select className="mt-0.5 block w-full rounded border border-slate-400 bg-white px-2 py-1"
                                value={draft.headings[index]} onChange={event => {
                                    const label = event.currentTarget.value;
                                    setDraft(previous => ({
                                        ...previous,
                                        headings: index === 0 ? [label, previous.headings[1]] : [previous.headings[0], label]
                                    }));
                                }}>
                                <option value="">Choose a label</option>
                                {labelOptions.map(label => <option key={label}>{label}</option>)}
                            </select>
                        </label>
                    )}
                </div>
                <button type="submit" disabled={!ready}
                    className="mt-3 rounded bg-indigo-700 px-3 py-1.5 font-semibold text-white disabled:bg-slate-500">
                    Build display
                </button>
            </form>
            <section aria-label={`${name} preview`} className="rounded-lg border border-slate-200 bg-white p-3">
                <h2 className="mb-3 text-sm font-semibold">{name} preview</h2>
                <DisplayPreview format={format} rows={rows} headings={built?.headings ?? emptyHeadings} scale={data.scale} />
                {!built && <p className="mt-3 text-sm text-slate-600">The display appears here when you build it.</p>}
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
    const exerciseKey = JSON.stringify([payload.seed, payload.isSolutionView, config, data.scale, data.categories]);
    return <FrequencyEditor key={exerciseKey} data={data} format={format} requested={requested} isSolutionView={payload.isSolutionView} />;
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
