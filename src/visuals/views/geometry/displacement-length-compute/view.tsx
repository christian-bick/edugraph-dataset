import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {PointTriple, spatialCoordinates, spatialDistance, squareSum} from '../spatial-vector-format.tsx';
import {DisplacementLengthComputeViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'displacement-length-compute';
type Payload = ViewRenderPayload<typeof id>;

export function DisplacementLengthComputeCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    if (data.profile !== 'displacement') throw new ViewValidationError(id, 'Expected two spatial endpoints and their displacement.');
    const subtraction = data.end.map((value, index) => `${value} − (${data.start[index]})`).join(', ');
    return <ExerciseCard title="Find a distance in space">
        <div className="flex gap-7 rounded-lg border border-slate-200 bg-slate-50 p-3"><PointTriple name="A" point={data.start} /><PointTriple name="B" point={data.end} /></div>
        <p>Find the three components of the displacement from A to B. Use the dot product of this vector with itself to calculate the distance.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p className="font-mono">d = B − A = ({subtraction}) = {spatialCoordinates(data.direction)}</p>
            <p className="font-mono">d · d = {squareSum(data.direction)} = {data.squaredLength}</p>
            <p>The distance is the positive square root, <strong>{spatialDistance(data.squaredLength)} coordinate units</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(DisplacementLengthComputeViewSchema, DisplacementLengthComputeCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
