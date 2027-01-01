import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {spatialDot, spatialSubtract} from '../../../../types/spatial-affine-objects.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {Incidence, ObjectEquation} from '../spatial-affine-format.tsx';
import {PointTriple, spatialCoordinates, spatialDistance, squareSum} from '../spatial-vector-format.tsx';
import {ProjectionDistanceComputeViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'projection-distance-compute';
type Payload = ViewRenderPayload<typeof id>;

export function ProjectionDistanceComputeCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    if (data.kind !== 'point-distance') throw new ViewValidationError(id, 'Expected one point and its projection onto a line or plane.');
    const {object, point, foot, separation, squaredDistance} = data;
    return <ExerciseCard title={`Project a point onto a ${object.kind}`}>
        <p><PointTriple name="P" point={point} /></p>
        <ObjectEquation name={object.kind === 'line' ? 'Line g' : 'Plane E'} object={object} parameter="t" />
        <p>Find the perpendicular foot, check that it satisfies the given equation, and calculate the distance from P to the {object.kind}.</p>
        {payload.isSolutionView && <WorkedAnswer>
            {object.kind === 'line' ? <p>Let B = {spatialCoordinates(object.base)} and u = {spatialCoordinates(object.direction)}. The condition (P − B − tu) · u = 0 gives
                {' '}<strong>t = (P − B) · u / (u · u) = {spatialDot(spatialSubtract(point, object.base), object.direction)}/{spatialDot(object.direction, object.direction)} = {foot.parameter}</strong>.</p>
                : <p>A perpendicular to the plane follows its normal n = {spatialCoordinates(object.normal)}. Set F = P − sn. The plane condition gives
                    {' '}<strong>s = (n · P − {object.constant})/(n · n) = ({spatialDot(object.normal, point)} − ({object.constant}))/{spatialDot(object.normal, object.normal)}</strong>.</p>}
            <Incidence name="F" witness={foot} object={object} parameter="t" />
            <p className="font-mono">P − F = {spatialCoordinates(separation)}. Distance = √({squareSum(separation)}) = <strong>{spatialDistance(squaredDistance)}</strong>.</p>
            {squaredDistance === 0 && <p>P is already on the {object.kind} and projects to itself.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(ProjectionDistanceComputeViewSchema, ProjectionDistanceComputeCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
