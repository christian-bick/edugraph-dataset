import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRepeatedUnitModel} from '../../../../types/problem-guards/repeated-unit-model.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {MeasureRepeatedUnitStoryViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-repeated-unit-story';
const stories = {
    length: {context: 'Equal strips are laid end to end to mark a length.', unit: 'cm', item: 'strips', prompt: 'What is the marked length?'},
    area: {context: 'Square tiles cover a display board without gaps or overlaps.', unit: 'cm²', item: 'tiles', prompt: 'What area do the tiles cover?'},
    volume: {context: 'Identical cube blocks fill a box. The diagram shows each layer of blocks from above.', unit: 'cm³', item: 'blocks', prompt: 'What volume do the blocks fill?'}
} as const;
const layerNames = ['Bottom layer', 'Second layer', 'Third layer'];

export function MeasureRepeatedUnitStoryCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isRepeatedUnitModel(data)) throw new ViewValidationError(VIEW_ID, 'Expected one consistent iteration model and unit scale.');
    const {dimension, rows, columns, layers, count, unitSize, measure} = data;
    const story = stories[dimension];
    const individualName = {length: 'strip', area: 'tile', volume: 'block'}[dimension];

    return (
        <main className="w-[760px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="text-xl">{story.context} Each {individualName} represents {unitSize} {story.unit}.</p>
            <div className="my-5 flex flex-wrap items-end gap-6" aria-label={`${story.item} arranged in their repeated units`}>
                {Array.from({length: layers}, (_, layer) => (
                    <figure key={layer} data-role="unit-layer">
                        {dimension === 'volume' && <figcaption className="mb-1 text-center text-base font-semibold">{layerNames[layer]}</figcaption>}
                        <div className="grid w-fit border-l border-t border-slate-700" style={{gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`}}>
                            {Array.from({length: rows * columns}, (_, index) => (
                                <span key={index} data-role="repeated-unit" className={`block border-b border-r border-slate-700 bg-sky-100 ${dimension === 'length' ? 'h-9 w-20' : 'size-9'}`} />
                            ))}
                        </div>
                    </figure>
                ))}
            </div>
            <p className="text-lg font-semibold">How many {story.item} are there? {story.prompt}</p>
            {isSolutionView && (
                <section className="mt-4 space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-lg text-emerald-950" aria-label="Unit count and standard measure">
                    <p>{dimension === 'length' ? `There are ${count} strips in a row.` : dimension === 'area'
                        ? `${rows} rows of ${columns} tiles give ${count} tiles.`
                        : `${layers} layers with ${rows * columns} blocks in each give ${count} blocks.`}</p>
                    <p className="text-xl font-bold" data-role="standard-measure">{count} × {unitSize} {story.unit} = {measure} {story.unit}</p>
                </section>
            )}
        </main>
    );
}

const MeasureRepeatedUnitStory = withConfig(MeasureRepeatedUnitStoryViewSchema, MeasureRepeatedUnitStoryCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<MeasureRepeatedUnitStory payload={payload} />);
    };
}
