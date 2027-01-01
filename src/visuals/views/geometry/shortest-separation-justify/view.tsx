import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {type SpatialLine, spatialDot, spatialSubtract} from '../../../../types/spatial-affine-objects.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {Incidence, ObjectEquation} from '../spatial-affine-format.tsx';
import {spatialCoordinates, spatialDistance, squareSum} from '../spatial-vector-format.tsx';
import {ShortestSeparationJustifyViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'shortest-separation-justify';
type Payload = ViewRenderPayload<typeof id>;

function PairOfLineEquations({first, second}: {first: SpatialLine; second: SpatialLine}) {
    const u = first.direction, v = second.direction, difference = spatialSubtract(second.base, first.base);
    const mixed = spatialDot(u, v);
    return <>
        <p>Use base points A = {spatialCoordinates(first.base)} and B = {spatialCoordinates(second.base)}. With line directions u and v,
            the separation is Q − P = (B − A) + sv − tu. Set its dot products with u and v equal to zero:</p>
        <div className="font-mono">
            <p>{spatialDot(u, u)}t − ({mixed})s = {spatialDot(difference, u)}</p>
            <p>{mixed}t − ({spatialDot(v, v)})s = {spatialDot(difference, v)}</p>
        </div>
    </>;
}

export function ShortestSeparationJustifyCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    if (data.kind !== 'object-distance') throw new ViewValidationError(id, 'Expected two affine objects and their closest witnesses.');
    const {first, second, feet: [p, q], separation, squaredDistance, relation} = data;
    const skew = relation === 'skew';
    return <ExerciseCard title="Find the shortest separation in space">
        <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <ObjectEquation name="First object" object={first} parameter="t" />
            <ObjectEquation name="Second object" object={second} parameter="s" />
        </div>
        <p>Find the distance between the two objects. Give a common point if they meet. Otherwise find the endpoints of a shortest segment and justify its minimality.</p>
        {payload.isSolutionView && <WorkedAnswer>
            {skew && first.kind === 'line' && second.kind === 'line' && <PairOfLineEquations first={first} second={second} />}
            <Incidence name="P" witness={p} object={first} parameter="t" />
            <Incidence name={relation === 'intersect' ? 'P' : 'Q'} witness={q} object={second} parameter="s" />
            {relation === 'intersect' ? <p>The verified point belongs to both objects, so the distance is <strong>0</strong>.</p> : <>
                <p className="font-mono">Q − P = {spatialCoordinates(separation)}. ‖Q − P‖ = √({squareSum(separation)}) = <strong>{spatialDistance(squaredDistance)}</strong>.</p>
                <p>{first.kind === 'line' ? <>The separation dotted with the first line direction is {spatialDot(separation, first.direction)}.</>
                    : <>The separation is parallel to the first plane normal {spatialCoordinates(first.normal)}.</>}
                    {' '}{second.kind === 'line' ? <>Its dot product with the second line direction is {spatialDot(separation, second.direction)}.</>
                        : <>It is parallel to the second plane normal {spatialCoordinates(second.normal)}.</>}</p>
                <p>Moving either endpoint within its object adds a vector perpendicular to Q − P. By the Pythagorean theorem, this can only increase the squared length or leave it unchanged. The displayed length is minimal.</p>
            </>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(ShortestSeparationJustifyViewSchema, ShortestSeparationJustifyCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
