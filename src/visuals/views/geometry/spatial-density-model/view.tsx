import type {SpatialDensityProblem} from '../../../../types/spatial-density-problems.ts';
import {formatFraction} from '../../../helpers/fraction.ts';
import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {SpatialDensityModelViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const settings = {
    'imperial-area': {first: 'One neighborhood', other: 'another nearby neighborhood', unit: 'square miles', perUnit: 'square mile', amount: 'residents', trait: 'similar settlement density'},
    'metric-area': {first: 'One garden plot', other: 'another plot planted in the same way', unit: 'square meters', perUnit: 'square meter', amount: 'seedlings', trait: 'similar seedling spacing and germination'},
    'imperial-volume': {first: 'One fill of dry mulch', other: 'another fill of the same mulch', unit: 'cubic feet', perUnit: 'cubic foot', amount: 'pounds of mulch', trait: 'similar packing and moisture'},
    'metric-volume': {first: 'One collection of packing material', other: 'another collection of the same material', unit: 'cubic meters', perUnit: 'cubic meter', amount: 'kilograms of material', trait: 'similar packing and materials'}
};

type Payload = ViewRenderPayload<'spatial-density-model'>;
export function SpatialDensityModelTask({data, answer}: {data: SpatialDensityProblem; answer: boolean}) {
    const {profile, measuredExtent, measuredAmount, requestedExtent, expectedAmount, density} = data;
    const {first, other, unit, perUnit, amount, trait} = settings[profile];
    const rate = density.denominator === 1 ? String(density.numerator) : formatFraction(density);
    return <ExerciseCard title="Use density to estimate an amount">
        <p>{first} occupies {measuredExtent} {unit} and contains {measuredAmount} {amount}.</p>
        <p>Find its average density. Use that density to estimate the amount in {other} occupying {requestedExtent} {unit}.
            Explain the assumption behind the estimate.</p>
        {answer && <WorkedAnswer>
            <p>Average density = ({measuredAmount} {amount})/({measuredExtent} {unit}) = {rate} {amount} per {perUnit}.</p>
            <p>Estimate = ({rate} {amount} per {perUnit}) × ({requestedExtent} {unit}) = {expectedAmount} {amount}. The {unit} cancel.</p>
            <p>The estimate uses the original average density in the second region. It assumes {trait}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
const View = withConfig(SpatialDensityModelViewSchema, ({payload}: {payload: Payload}) =>
    <SpatialDensityModelTask data={payload.problem.data} answer={payload.isSolutionView} />);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
