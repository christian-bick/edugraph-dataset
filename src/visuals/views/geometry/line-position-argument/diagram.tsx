import type {PlaneCoordinatePair} from '../../../../types/geometry-problems.ts';
import {linePositionWitness, type PlaneLinePositionProof} from '../../../../types/plane-line-position-proof.ts';
import {counterclockwiseAngleArc, pointOnAngleCircle} from '../helpers.ts';

type Point = PlaneCoordinatePair;
const move = ([x, y]: Point, [u, v]: Point, scale = 1): Point => [x + scale * u, y + scale * v];
const project = ([x, y]: Point): Point => [310 + 29 * x, 139 - 29 * y];
const path = (points: readonly Point[]): string => points.map((point, index) => (index ? 'L' : 'M') + project(point).join(' ')).join('');
const stroke = '#1f4d75';

function AngleMark({at, rays, label, color}: {at: Point; rays: readonly [Point, Point]; label: string; color: string}) {
    const [x, y] = project(at);
    const [first, second] = rays.map(([u, v]) => Math.atan2(v, u) * 180 / Math.PI) as [number, number];
    const sweep = (second - first + 360) % 360;
    const start = sweep > 180 ? second : first;
    const span = Math.min(sweep, 360 - sweep);
    const text = pointOnAngleCircle(x, y, 44, start + span / 2);
    return <g data-given-angle={label}>
        <path d={counterclockwiseAngleArc(x, y, 28, start, start + span)} stroke={color} fill="none" strokeWidth="2.6" />
        <text x={text.x} y={text.y + 4} textAnchor="middle" fill={color} fontSize="17" fontWeight="bold">{label}</text>
    </g>;
}

function LineLabel({point, label}: {point: Point; label: string}) {
    const [x, y] = project(point);
    return <text x={x} y={y} fill={stroke} fontSize="16" fontStyle="italic" fontWeight="bold">{label}</text>;
}

function ParallelDiagram({proof, answer}: {proof: Extract<PlaneLinePositionProof, {kind: 'parallel'}>; answer: boolean}) {
    const [lower, upper] = linePositionWitness(proof);
    const transversal: Point = [upper[0] - lower[0], upper[1] - lower[1]];
    const horizontal: Point = [proof.lean, 0];
    const reverse = ([x, y]: Point): Point => [-x, -y];
    const lowerRays = [transversal, horizontal] as const;
    const upperRays = proof.pair === 'corresponding' ? lowerRays
        : [reverse(transversal), proof.pair === 'alternate' ? reverse(horizontal) : horizontal] as const;
    return <svg viewBox="0 0 620 280" className="block h-auto w-full rounded-md border border-slate-200 bg-slate-50"
        role="img" aria-label="Two lines cut by one transversal with a given angle pair">
        <path d={path([[-8.3, upper[1]], [8.3, upper[1]]]) + path([[-8.3, lower[1]], [8.3, lower[1]]])}
            stroke={stroke} strokeWidth="3" fill="none" />
        <path d={path([move(lower, transversal, -.16), move(upper, transversal, .16)])}
            stroke="#11796d" strokeWidth="3" fill="none" />
        <LineLabel point={[8.6, upper[1]]} label="r" /><LineLabel point={[8.6, lower[1]]} label="s" />
        <AngleMark at={lower} rays={lowerRays} label="α" color="#9d410d" />
        <AngleMark at={upper} rays={upperRays} label="β" color="#62408c" />
        {answer && <g data-role="position-conclusion-mark" stroke={stroke} strokeWidth="2.6" fill="none">
            {[lower[1], upper[1]].map(y => <path key={y} d={path([[6.4, y - .18], [6.65, y], [6.4, y + .18]])} />)}
        </g>}
    </svg>;
}

function PerpendicularDiagram({proof, answer}: {proof: Extract<PlaneLinePositionProof, {kind: 'perpendicular'}>; answer: boolean}) {
    const [origin, r, s] = linePositionWitness(proof);
    const reverse: Point = [-r[0], -r[1]];
    const squareA = move(origin, r, .11), squareB = move(origin, s, .11);
    return <svg viewBox="0 0 620 280" className="block h-auto w-full rounded-md border border-slate-200 bg-slate-50"
        role="img" aria-label="Two intersecting lines with two adjacent equal angles marked">
        <path d={path([move(origin, r, -1.6), move(origin, r, 1.6)]) + path([move(origin, s, -.87), move(origin, s, .87)])}
            stroke={stroke} strokeWidth="3" fill="none" />
        <LineLabel point={move(origin, r, 1.66)} label="r" /><LineLabel point={move(origin, s, .92)} label="s" />
        <AngleMark at={origin} rays={[r, s]} label="α" color="#9d410d" />
        <AngleMark at={origin} rays={[s, reverse]} label="β" color="#62408c" />
        {answer && <path d={path([squareA, move(squareA, s, .11), squareB])} data-role="position-conclusion-mark"
            stroke={stroke} strokeWidth="2.3" fill="none" />}
    </svg>;
}

export function LinePositionDiagram({proof, answer}: {proof: PlaneLinePositionProof; answer: boolean}) {
    return proof.kind === 'parallel' ? <ParallelDiagram proof={proof} answer={answer} /> : <PerpendicularDiagram proof={proof} answer={answer} />;
}
