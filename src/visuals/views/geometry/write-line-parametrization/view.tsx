import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {SpatialTriple} from '../../../../types/spatial-vector-configurations.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {WriteLineParametrizationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'write-line-parametrization';
type Payload = ViewRenderPayload<typeof id>;

export function WriteLineParametrizationCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    if (data.profile !== 'line') throw new ViewValidationError(id, 'Expected two distinct points determining a line.');
    const coordinate = (point: SpatialTriple) => `(${point.slice(0, data.dimension).join(', ')})`;
    return <ExerciseCard title="Write a line parametrization">
        <p className="font-mono">A {coordinate(data.base)} B {coordinate(data.other)}</p>
        <p>Find a nonzero direction vector for the line through A and B. Write a parametric equation with a real parameter, then check both given points.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p className="font-mono">B − A = {coordinate(data.other)} − {coordinate(data.base)} = {coordinate(data.direction)}</p>
            <p className="font-mono">X = {coordinate(data.base)} + t{coordinate(data.direction)}, t ∈ ℝ</p>
            <p>At t = 0 the equation gives A, and at t = 1 it gives B. A different point on this same line and any nonzero multiple of the direction give an equivalent parametrization.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(WriteLineParametrizationViewSchema, WriteLineParametrizationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
