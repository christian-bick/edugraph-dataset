import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {DisplayCard, DisplayValues, QuantityDisplay} from '../quantity-display-card.tsx';
import {withConfig} from '../../withConfig.tsx';
import {DisplayReferenceChoiceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'display-reference-choice';

export function DisplayReferenceChoice({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    const {display, data: values, increment, reference, referenceChoices, unit} = data;
    const bar = display === 'bar-graph';
    return <DisplayCard>
        <h1 className="text-2xl font-semibold">Choose an axis reference</h1>
        <DisplayValues data={data} />
        <p>{bar
            ? 'Use bar lengths to compare the actual quantities.'
            : `Show how much each observation has changed from the first recorded value of ${values[0].value} ${unit}.`}
            {' '}Keep the increment at {increment} {unit}.</p>
        <p>Which reference value fits this goal? Choose from {referenceChoices.join(', ')} {unit}, label
            the axis starting value, and justify the choice.</p>
        {payload.isSolutionView && <>
            <QuantityDisplay data={data} increment={increment} />
            <p className="rounded border border-emerald-500 p-3">
                Start at {reference} {unit}. {bar
                    ? 'A zero baseline makes each full bar length proportional to its quantity.'
                    : 'Starting at the first value makes each height show the change since that observation.'}
            </p>
        </>}
    </DisplayCard>;
}

const ConfiguredView = withConfig(DisplayReferenceChoiceViewSchema, DisplayReferenceChoice);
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
