import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {SpatialDensityModelViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const settings = {
    'imperial-area': {first: 'One neighborhood', other: 'another nearby neighborhood', unit: 'square miles', amount: 'residents', trait: 'similar settlement density'},
    'metric-area': {first: 'One garden plot', other: 'another plot planted in the same way', unit: 'square meters', amount: 'seedlings', trait: 'similar seedling spacing and germination'},
    'imperial-volume': {first: 'One fill of dry mulch', other: 'another fill of the same mulch', unit: 'cubic feet', amount: 'pounds of mulch', trait: 'similar packing and moisture'},
    'metric-volume': {first: 'One collection of packing material', other: 'another collection of the same material', unit: 'cubic meters', amount: 'kilograms of material', trait: 'similar packing and materials'}
};

type Payload = ViewRenderPayload<'spatial-density-model'>;
const View = withConfig(SpatialDensityModelViewSchema, ({payload}: {payload: Payload}) => {
    const {profile, measuredExtent, measuredAmount, requestedExtent, expectedAmount} = payload.problem.data;
    const {first, other, unit, amount, trait} = settings[profile];
    return <ExerciseCard title="Use density to estimate an amount">
        <p>{first} occupies {measuredExtent} {unit} and contains {measuredAmount} {amount}.</p>
        <p>Find its average density. Use that density to estimate the amount in {other} occupying {requestedExtent} {unit}.
            Explain the assumption behind the estimate.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>Average density = ({measuredAmount} {amount})/({measuredExtent} {unit}).</p>
            <p>Multiply by {requestedExtent} {unit}. The {unit} cancel, giving an estimated {expectedAmount} {amount}.</p>
            <p>The estimate uses the original average density in the second region. It assumes {trait}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
});
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
