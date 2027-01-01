import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {InterpretDotProductViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'interpret-dot-product';
type Payload = ViewRenderPayload<typeof id>;
const angleDescription = {acute: 'The included angle is acute.', perpendicular: 'The included angle is 90°, so the vectors are perpendicular.', obtuse: 'The included angle is obtuse.'};

export function InterpretDotProductCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    if (!('magnitudes' in data) || data.magnitudes.some(value => value <= 0) || Math.abs(data.dot) >= data.magnitudes[0] * data.magnitudes[1]) {
        throw new ViewValidationError(id, 'Expected two positive magnitudes and a nonparallel dot product.');
    }
    const [a, b] = data.magnitudes;
    const sign = data.dot < 0 ? 'negative' : data.dot > 0 ? 'positive' : 'zero';
    return <ExerciseCard title="Interpret a dot product">
        <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono">‖u‖ = {a}  ‖v‖ = {b}  u · v = {data.dot}</p>
        <p>Is the angle between the vectors acute, right or obtuse? Explain how the magnitudes and dot product determine the answer.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p className="font-mono">cos θ = (u · v)/(‖u‖‖v‖) = {data.dot}/({a} × {b})</p>
            <p>The denominator is positive, so the cosine has the same sign as the dot product. Here the cosine is {sign}. <strong>{angleDescription[data.profile]}</strong></p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(InterpretDotProductViewSchema, InterpretDotProductCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
