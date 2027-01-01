import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {SpatialAngleProblem} from '../../../../types/spatial-vector-configurations.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {PointTriple, spatialCoordinates, spatialDistance, spatialProduct} from '../spatial-vector-format.tsx';
import {SpatialAngleComputeViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'spatial-angle-compute';
type Payload = ViewRenderPayload<typeof id>;

function AngleCalculation({data}: {data: SpatialAngleProblem}) {
    const [u, v] = data.directions;
    const [uSquared, vSquared, oppositeSquared] = data.squaredLengths;
    const [ab, ac, bc] = data.squaredLengths.map(spatialDistance);
    return <WorkedAnswer>
        {data.profile === 'dot-angle' ? <>
            <p>From A the directions are <strong>{spatialCoordinates(u)}</strong> toward B and <strong>{spatialCoordinates(v)}</strong> toward C, with lengths {ab} and {ac}.</p>
            <p className="font-mono">AB · AC = {spatialProduct(u, v)} = {data.dot}</p>
            <p className="font-mono">cos θ = {data.dot} / ({ab} × {ac})</p>
        </> : <>
            <p>The three coordinate distances give <strong>AB = {ab}, AC = {ac}, BC = {bc}</strong>.</p>
            <p>The side opposite θ is BC, so the cosine law gives:</p>
            <p className="font-mono">cos θ = ({uSquared} + {vSquared} − {oppositeSquared}) / (2 × {ab} × {ac})</p>
        </>}
        <p>Applying inverse cosine in degrees gives <strong>θ {Number.isInteger(data.degrees) ? '=' : '≈'} {Number(data.degrees.toFixed(1))}°</strong>.</p>
    </WorkedAnswer>;
}

export function SpatialAngleComputeCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    if (data.profile !== 'dot-angle' && data.profile !== 'cosine-angle') throw new ViewValidationError(id, 'Expected a spatial triangle with a marked angle at A.');
    return <ExerciseCard title="Find an angle in space">
        <div className="flex gap-6 rounded-lg border border-slate-200 bg-slate-50 p-3"><PointTriple name="A (vertex)" point={data.vertex} /><PointTriple name="B" point={data.ends[0]} /><PointTriple name="C" point={data.ends[1]} /></div>
        <p>Find ∠BAC in degrees. {data.profile === 'dot-angle' ? 'Use the dot product and the lengths of the two vectors from A.' : 'Find the three side lengths from the coordinates and use the cosine law.'}</p>
        {payload.isSolutionView && <AngleCalculation data={data} />}
    </ExerciseCard>;
}

const View = withConfig(SpatialAngleComputeViewSchema, SpatialAngleComputeCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
