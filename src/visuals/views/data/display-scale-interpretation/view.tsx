import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {DisplayCard, QuantityDisplay} from '../quantity-display-card.tsx';
import {withConfig} from '../../withConfig.tsx';
import {DisplayScaleInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'display-scale-interpretation';

export function DisplayScaleInterpretation({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    const marked = data.data[1];
    const {reference, increment, alternateIncrement, unit, feature} = data;
    const refersToOrigin = feature === 'reference';
    const otherReference = data.referenceChoices.find(choice => choice !== reference) ?? reference;
    const secondDisplay = refersToOrigin ? {...data, reference: otherReference} : data;
    return <DisplayCard>
        <h1 className="text-2xl font-semibold">{refersToOrigin ? 'Interpret the axis reference' : 'Read the tick intervals'}</h1>
        <p>{refersToOrigin
            ? `At what value does each vertical axis start? Explain how the reference changes the distance to the orange mark for ${marked.name}.`
            : `How much does one vertical interval represent on each display? Use the ticks to explain what the orange mark for ${marked.name} represents.`}</p>
        <div className="grid grid-cols-2 gap-3">
            <div><QuantityDisplay data={data} increment={increment} /></div>
            <div><QuantityDisplay data={secondDisplay} increment={refersToOrigin ? increment : alternateIncrement} /></div>
        </div>
        {payload.isSolutionView && <div className="space-y-2 rounded border border-emerald-500 p-3">
            {refersToOrigin ? <p>The references are {reference} and {otherReference} {unit}. The same value
                of {marked.value} {unit} is {marked.value - reference} {unit} above the reference on the first display
                and {marked.value - otherReference} {unit} above the reference on the second.</p>
                : <><p>The first display increases by {reference + increment} − {reference} = {increment} {unit} per tick.
                    The second increases by {reference + alternateIncrement} − {reference} = {alternateIncrement} {unit}.</p>
                <p>The orange mark represents {marked.value} {unit} on both displays.
                    Changing the increment changes the number of intervals used to reach it.</p></>}
        </div>}
    </DisplayCard>;
}

const ConfiguredView = withConfig(DisplayScaleInterpretationViewSchema, DisplayScaleInterpretation);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<ConfiguredView payload={payload} />);
        }
    };
}
