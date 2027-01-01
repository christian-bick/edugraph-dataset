import type {PlaneAngleTheoremProblem} from '../../../types/problems.ts';
import {GeometryExercise} from './geometry-exercise-layout.tsx';
import {counterclockwiseAngleArc, pointOnAngleCircle, type GeometryPoint} from './helpers.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {isTriangleSimilarityProof} from '../../../types/triangle-similarity-proofs.ts';
import {SimilarityExercise} from './triangle-similarity-proof.tsx';

const angleColors = {first: '#047857', second: '#4338ca', third: '#9a3412'};
const heading = (vertex: GeometryPoint, point: GeometryPoint) =>
    Math.atan2(vertex.y - point.y, point.x - vertex.x) * 180 / Math.PI;

function AngleMark({at, rays, label, color, radius = 30}: {
    at: GeometryPoint;
    rays: readonly [GeometryPoint, GeometryPoint];
    label: string;
    color: string;
    radius?: number;
}) {
    const first = heading(at, rays[0]), second = heading(at, rays[1]);
    const sweep = (second - first + 360) % 360;
    const start = sweep <= 180 ? first : second;
    const span = Math.min(sweep, 360 - sweep);
    const text = pointOnAngleCircle(at.x, at.y, radius + 14, start + span / 2);
    return <g data-angle-mark={label}>
        <path d={counterclockwiseAngleArc(at.x, at.y, radius, start, start + span)}
            fill="none" stroke={color} strokeWidth="2.6"/>
        <text x={text.x} y={text.y + 5} fill={color} fontSize="18" fontWeight="bold" textAnchor="middle">{label}</text>
    </g>;
}

function ParallelMark({x, y, line, color = '#0f766e'}: {x: number; y: number; line: string; color?: string}) {
    return <path data-parallel-mark={line} d={`M ${x - 7} ${y - 6} L ${x} ${y} L ${x - 7} ${y + 6}`}
        fill="none" stroke={color} strokeWidth="2.3"/>;
}

function horizontalRays(vertex: GeometryPoint): readonly [GeometryPoint, GeometryPoint] {
    return [{x: vertex.x - 1, y: vertex.y}, {x: vertex.x + 1, y: vertex.y}];
}

function ParallelTransversal({pair}: {pair: PlaneAngleTheoremProblem['transversalAngles']}) {
    const bottom = {x: 191, y: 248}, top = {x: 346, y: 16};
    const cross = (y: number): GeometryPoint => ({x: bottom.x + (top.x - bottom.x) * (y - bottom.y) / (top.y - bottom.y), y});
    const upper = cross(70), lower = cross(190);
    const [, upperRight] = horizontalRays(upper);
    const [lowerLeft, lowerRight] = horizontalRays(lower);
    const upperRay = pair === 'corresponding' ? top : bottom;
    const lowerRay = pair === 'alternate' ? lowerLeft : lowerRight;
    return <svg viewBox="0 0 640 260" role="img" aria-label="Two parallel lines cut by one transversal" className="w-full rounded-xl bg-slate-50">
        <path d="M75 70H565 M75 190H565" stroke="#1d4ed8" strokeWidth="3"/>
        <ParallelMark x={487} y={upper.y} line="upper" color="#1d4ed8"/>
        <ParallelMark x={487} y={lower.y} line="lower" color="#1d4ed8"/>
        <line x1={bottom.x} y1={bottom.y} x2={top.x} y2={top.y} stroke="#0f766e" strokeWidth="3"/>
        <AngleMark at={upper} rays={[upperRight, upperRay]} label="α" color={angleColors.first}/>
        <AngleMark at={lower} rays={[lowerRay, top]} label="β" color={angleColors.second}/>
    </svg>;
}

function projectTriangle(triangle: PlaneAngleTheoremProblem['triangle'], left: number, unit: number) {
    const [a, b, c] = triangle;
    const project = ([x, y]: typeof a): GeometryPoint => ({x: left + x * unit, y: 218 - y * unit});
    return [project(a), project(b), project(c)] as const;
}

const trianglePoints = (...points: GeometryPoint[]) => points.map(({x, y}) => `${x},${y}`).join(' ');

function SimilarityArgumentDiagram({data}: {data: PlaneAngleTheoremProblem}) {
    const shapes = [
        {corners: projectTriangle(data.triangle, 95, 16), fill: '#dbeafe', stroke: '#1d4ed8'},
        {corners: projectTriangle(data.triangle, 314, 16 * data.dilation), fill: '#ccfbf1', stroke: '#0f766e'}
    ];
    return <svg viewBox="0 0 640 260" role="img" aria-label="Two triangles with corresponding pairs of angles marked"
        className="w-full rounded-xl bg-slate-50">
        {shapes.map(({corners: [a, b, c], fill, stroke}) => <g key={fill}>
            <polygon points={trianglePoints(a, b, c)} fill={fill} stroke={stroke} strokeWidth="3"/>
            <AngleMark at={a} rays={[b, c]} label="α" color={angleColors.first} radius={22}/>
            <AngleMark at={b} rays={[c, a]} label="β" color={angleColors.second} radius={22}/>
        </g>)}
    </svg>;
}

function TriangleArgumentDiagram({data}: {data: PlaneAngleTheoremProblem}) {
    const [a, b, c] = projectTriangle(data.triangle, 136, 32);
    const sum = data.theorem === 'angle-sum';
    const [left, right] = horizontalRays(c);
    const d = {x: 540, y: b.y};
    return <svg viewBox="0 0 640 260" role="img" className="w-full rounded-xl bg-slate-50"
        aria-label={sum ? 'Triangle with matching angle marks at the base and on the parallel line' : 'Triangle with the side extended to the marked exterior angle'}>
        <polygon points={trianglePoints(a, b, c)} fill="#dbeafe" stroke="#1d4ed8" strokeWidth="3"/>
        {sum ? <>
            <line x1="65" y1={c.y} x2="565" y2={c.y} stroke="#0f766e" strokeWidth="2.3"/>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#0f766e" strokeWidth="2.3"/>
            <ParallelMark x={b.x - 56} y={b.y} line="AB"/>
            <ParallelMark x={507} y={c.y} line="through C"/>
            <AngleMark at={c} rays={[left, a]} label="α′" color={angleColors.first}/>
            <AngleMark at={c} rays={[b, right]} label="β′" color={angleColors.second}/>
        </> : <>
            <line x1={b.x} y1={b.y} x2={d.x} y2={d.y} stroke="#0f766e" strokeWidth="2.3"/>
            <AngleMark at={b} rays={[d, c]} label="δ" color="#a21caf"/>
        </>}
        <AngleMark at={a} rays={[b, c]} label="α" color={angleColors.first}/>
        <AngleMark at={b} rays={[c, a]} label="β" color={angleColors.second}/>
        <AngleMark at={c} rays={[a, b]} label="γ" color={angleColors.third}/>
        <g fontSize="18" fontWeight="bold">
            <text x={a.x - 15} y={a.y + 18}>A</text><text x={b.x + 5} y={b.y + 22}>B</text>
            <text x={c.x} y={c.y - 12} textAnchor="middle">C</text>
            {!sum && <text x={d.x} y={d.y + 22} textAnchor="middle">D</text>}
        </g>
    </svg>;
}

export function PlaneAngleArgument({data, answer}: {data: PlaneAngleTheoremProblem; answer: boolean}) {
    if (data.kind !== 'plane-angle-theorem-relations' || !data.triangle || data.triangle.length !== 3) {
        throw new ViewValidationError('plane-angle-informal-argument', 'Expected a plane angle construction with three triangle vertices.');
    }

    if (data.theorem === 'perpendicular-lines') {
        throw new ViewValidationError('plane-angle-informal-argument', 'Expected a direct angle theorem or triangle relation.');
    }
    if (data.theorem === 'parallel-section' || data.theorem === 'proportional-section') {
        if (!isTriangleSimilarityProof(data.similarityProof) || data.similarityProof.profile !== data.theorem) {
            throw new ViewValidationError('plane-angle-informal-argument', 'Expected the section and its angle relationships.');
        }
        return <SimilarityExercise proof={data.similarityProof} solution={answer} direct={false}/>;
    }
    const prompts = {
        'angle-sum': 'The line through C is parallel to AB. Explain why the three interior angles of the triangle add to 180°.',
        'exterior-angle': 'AB extends through B to D. Explain why the exterior angle CBD equals the sum of the interior angles at A and C.',
        'parallel-transversal': `The blue lines are parallel. Explain the relationship between the indicated ${data.transversalAngles === 'alternate' ? 'alternate interior' : data.transversalAngles === 'same-side' ? 'same-side interior' : 'corresponding'} angles α and β.`,
        aa: 'The two indicated pairs of corresponding angles agree. Explain why the two triangles must be similar.'
    };
    const parallelAnswer = data.transversalAngles === 'corresponding'
        ? 'The transversal has the same direction at both intersections, and the parallel lines share a direction. The two angles formed in the same relative position are equal.'
        : data.transversalAngles === 'alternate'
            ? 'The angle corresponding to α at the second intersection is vertically opposite β. Corresponding angles and vertically opposite angles are equal, so α = β.'
            : 'The angle corresponding to α at the second intersection is adjacent to β on a straight line. They are supplementary, so α + β = 180°.';
    const responses = {
        'angle-sum': 'Treat AC and BC as transversals of the parallel lines. Alternate interior angles give α = α′ and β = β′. The adjacent angles α′, γ and β′ make a straight angle at C. Substituting α and β gives α + γ + β = 180°.',
        'exterior-angle': 'The interior angle β and the exterior angle δ fill a straight angle at B, so β + δ = 180°. The triangle gives α + β + γ = 180°. Subtract β from both sums to get δ = α + γ.',
        'parallel-transversal': parallelAnswer,
        aa: 'Dilate one triangle so the side between its two marked angles has the same length as the corresponding side in the other triangle. Align the equal sides by a rigid motion. The equal endpoint angles determine the same two rays, whose intersection fixes the third vertex. The scaled triangle is therefore congruent to the other one.'
    };
    return <GeometryExercise prompt={prompts[data.theorem]} solution={answer && <p>{responses[data.theorem]}</p>}>
        {data.theorem === 'parallel-transversal' ? <ParallelTransversal pair={data.transversalAngles}/>
            : data.theorem === 'aa' ? <SimilarityArgumentDiagram data={data}/> : <TriangleArgumentDiagram data={data}/>}
    </GeometryExercise>;
}
