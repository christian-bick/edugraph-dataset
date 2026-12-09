import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {GeometricModelChoiceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'geometric-model-choice'>;
const mean = ([x, y]: readonly [number, number]): number => (x + y) / 2;
function GeometricModelChoice({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    const answer = payload.isSolutionView;
    if (data.kind === 'trunk') {
        const [bottom, middle, top] = data.circumferences;
        const volume = data.length * (middle / (2 * Math.PI)) ** 2 * Math.PI;
        return <ExerciseCard title="Choose a model for the trunk volume">
            <p>A forester wants a rough estimate of the volume of a {data.length} m section of trunk.
                Its circumferences near the bottom, middle and top are {bottom}, {middle} and {top} m.
                The canopy above it is {data.canopyWidth} m across.</p>
            <p>Choose an ideal solid. Explain which observations determine its dimensions, state one simplifying
                assumption, and estimate the volume.</p>
            {answer && <WorkedAnswer>
                <p>One model is a right circular cylinder with length {data.length} m and a constant circumference of {middle} m,
                    the middle reading. This treats the taper as small enough to use one representative cross-section.</p>
                <p>The canopy width does not measure the trunk. Use 2πr = {middle} for its cross-section,
                    so r = {middle}/(2π) m. The estimated volume πr² · {data.length} is {volume.toFixed(2)} m³.</p>
            </WorkedAnswer>}
        </ExerciseCard>;
    }
    const length = mean(data.longSides), width = mean(data.shortSides);
    return <ExerciseCard title="Choose a model for the site area">
        <p>A roughly four-sided garden site has opposite long edges of {data.longSides.join(' and ')} m and
            opposite short edges of {data.shortSides.join(' and ')} m. The existing fence is {data.fenceHeight} m high.</p>
        <p>Choose a plane figure to estimate the ground area. Explain which observations set its dimensions and what
            simplifications your model uses.</p>
        {answer && <WorkedAnswer>
            <p>One model is a rectangle. Assume the corners are approximately right angles and use the mean
                length of each pair of opposite edges.</p>
            <p>The estimated length is {length} m and width is {width} m. Fence height does not affect the ground area.
                The estimate is {length} · {width} = {length * width} m².</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(GeometricModelChoiceViewSchema, GeometricModelChoice);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
