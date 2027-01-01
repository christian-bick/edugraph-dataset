import {createRoot} from 'react-dom/client';
import type {AffineLinePair, AffineLinePlanePair, AffineObjectPairProblem, AffinePlanePair} from '../../../../types/affine-object-pairs.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {spatialCross, spatialDot, spatialSubtract} from '../../../../types/spatial-affine-objects.ts';
import type {SpatialTriple} from '../../../../types/spatial-vector-configurations.ts';
import {validateProblemData} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ObjectEquation} from '../spatial-affine-format.tsx';
import {spatialCoordinates} from '../spatial-vector-format.tsx';
import {ClassifyAffinePositionsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'classify-affine-positions';
type Payload = ViewRenderPayload<typeof id>;

function Objects({data}: {data: AffineObjectPairProblem}) {
    if (data.kind === 'line-and-plane') return <>
        <ObjectEquation name="Line g" object={data.line} parameter="t" />
        <ObjectEquation name="Plane E" object={data.plane} parameter="" />
    </>;
    const lines = data.kind === 'lines';
    return <>
        <ObjectEquation name={lines ? 'Line g' : 'Plane E'} object={data.first} parameter="t" dimension={lines ? data.dimension : 3} />
        <ObjectEquation name={lines ? 'Line h' : 'Plane F'} object={data.second} parameter="s" dimension={lines ? data.dimension : 3} />
    </>;
}

function LinesProof({data}: {data: AffineLinePair}) {
    const {first, second, dimension, relation} = data;
    const coordinate = (point: SpatialTriple) => `(${point.slice(0, dimension).join(', ')})`;
    const difference = spatialSubtract(second.base, first.base);
    if (relation === 'equal' || relation === 'parallel') {
        const factor = second.direction[0] / first.direction[0];
        const parameter = difference[0] % first.direction[0] === 0
            ? String(difference[0] / first.direction[0]) : `${difference[0]}/${first.direction[0]}`;
        return <>
            <p>The second direction {coordinate(second.direction)} equals {factor} times the first direction {coordinate(first.direction)}.</p>
            <p>The difference between the two base points is <strong>{coordinate(difference)}</strong>.
                {' '}{relation === 'equal' ? `It equals ${parameter} times the first direction, so the second base point lies on g. The lines coincide and every point on either line is common.`
                    : `Its first component would require the factor ${parameter}, which fails in another component. The lines have no common point and are distinct parallel lines.`}</p>
        </>;
    }
    if (relation === 'skew') return <>
        <p>u and v are the directions. Their cross product is {coordinate(spatialCross(first.direction, second.direction))}, which is nonzero, so they are not parallel.</p>
        <p>The difference of the base points is {coordinate(difference)}. Its dot product with u × v is {spatialDot(difference, spatialCross(first.direction, second.direction))}. Thus that difference is not a combination of the two directions, so the line equations have no common point. The lines are <strong>skew</strong>.</p>
    </>;
    return <>
        <p>The two directions are not proportional. Equating the components of the two line equations gives t = {data.parameters![0]} and s = {data.parameters![1]}.</p>
        <p>Both substitutions give <strong>{coordinate(data.common!)}</strong>. This is the unique common point because the directions are not proportional.</p>
    </>;
}

function LinePlaneProof({data}: {data: AffineLinePlanePair}) {
    const coefficient = spatialDot(data.line.direction, data.plane.normal);
    const right = data.plane.constant - spatialDot(data.line.base, data.plane.normal);
    return <>
        <p>Substitute the expression for X from g into the equation for E. The resulting equation is <strong>{coefficient}t = {right}</strong>.</p>
        {data.relation === 'contained' ? <p>This holds for every real t, so the entire line g lies in the plane E, and g is their common point set.</p>
            : data.relation === 'parallel' ? <p>The equation is impossible. The line direction is perpendicular to the plane normal, so the line is parallel to the plane and disjoint from it.</p>
                : <p>The unique parameter is t = {data.parameter}. Substitution gives <strong>{spatialCoordinates(data.common!)}</strong>, the unique common point.</p>}
    </>;
}

function PlanesProof({data}: {data: AffinePlanePair}) {
    if (data.relation === 'intersect') {
        const common = data.common!;
        return <>
            <p>The two normal vectors are independent. Their cross product <strong>{spatialCoordinates(common.direction)}</strong> is a nonzero direction perpendicular to both.</p>
            <p>The point {spatialCoordinates(common.base)} satisfies both equations. Every point on the resulting line satisfies both, and the two independent equations in three coordinates leave just one free parameter.</p>
            <ObjectEquation name="Common line" object={common} parameter="t" />
        </>;
    }
    const factor = data.second.normal[0] / data.first.normal[0];
    return <>
        <p>The second normal is {factor} times the first. Multiplying the first equation by {factor} gives the same left side as the second.</p>
        <p>{data.relation === 'equal' ? 'The right sides then agree too, so both equations describe the same plane. It is the entire common point set.'
            : `The right sides are ${factor * data.first.constant} and ${data.second.constant}. No point can satisfy both. The planes are parallel and distinct.`}</p>
    </>;
}

export function ClassifyAffinePositionsCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    validateProblemData(id, data, ['kind', 'relation']);
    return <ExerciseCard title="Classify the position of two affine objects">
        <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3"><Objects data={data} /></div>
        <p>Determine the set of points that satisfy both equations. Use the directions or normals and the common point set to justify the relative position.</p>
        {payload.isSolutionView && <WorkedAnswer>{data.kind === 'lines' ? <LinesProof data={data} />
            : data.kind === 'planes' ? <PlanesProof data={data} /> : <LinePlaneProof data={data} />}</WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(ClassifyAffinePositionsViewSchema, ClassifyAffinePositionsCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
