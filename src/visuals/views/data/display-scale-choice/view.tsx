import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {DisplayCard, DisplayValues, QuantityDisplay} from '../quantity-display-card.tsx';
import {withConfig} from '../../withConfig.tsx';
import {DisplayScaleChoiceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'display-scale-choice';

export function DisplayScaleChoice({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    const max = Math.max(...data.data.map(point => point.value));
    const {reference, intervals, increment, incrementChoices, unit} = data;
    return <DisplayCard>
        <h1 className="text-2xl font-semibold">Choose a tick increment</h1>
        <DisplayValues data={data} />
        <p>Start at {reference} {unit} and use {intervals} equal intervals. Which is the smallest
            listed increment that displays every value? Explain your choice.</p>
        <p>Available increments ({unit}): {incrementChoices.join(', ')}</p>
        <QuantityDisplay data={data} increment={increment} blank={!payload.isSolutionView} />
        {payload.isSolutionView && <p className="rounded border border-emerald-500 p-3">
            The axis must span {max} − {reference} = {max - reference} {unit}.
            Each interval must span at least ({max} − {reference}) ÷ {intervals} {unit}.
            The smallest listed increment that fits is {increment} {unit}.
        </p>}
    </DisplayCard>;
}

const ConfiguredView = withConfig(DisplayScaleChoiceViewSchema, DisplayScaleChoice);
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
