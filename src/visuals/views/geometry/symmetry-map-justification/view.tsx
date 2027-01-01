import {createRoot} from 'react-dom/client';
import type {PlaneCoordinatePair} from '../../../../types/geometry-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPlaneSymmetryMapProblem, type PlaneSymmetryTrial, tracePlaneSymmetry} from '../../../../types/problem-guards/plane-symmetry-map.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {coordinateRule, describeMotion, formatPoint} from '../plane-motion-rendering.tsx';
import {SymmetryMapJustificationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'symmetry-map-justification';
type Payload = ViewRenderPayload<typeof VIEW_ID>;
const name = (index: number) => 'ABCDEFGH'[index]!;

function SymmetryDiagram({trial, answer, counterexample}: {trial: PlaneSymmetryTrial; answer: boolean; counterexample: number}) {
    const {stages: [source, image], motions: [motion]} = trial;
    const bound = Math.max(4, ...[...source, ...image].flat().map(Math.abs)) + 1;
    const unit = 129 / bound;
    const project = ([x, y]: PlaneCoordinatePair): PlaneCoordinatePair => [205 + x * unit, 152 - y * unit];
    const polygon = (points: readonly PlaneCoordinatePair[]) => points.map(point => project(point).join(',')).join(' ');
    const [left, bottom] = project([-bound, -bound]), [right, top] = project([bound, bound]);
    const axes = {x: `M${left} 152H${right}`, y: `M205 ${top}V${bottom}`,
        'y=x': `M${left} ${bottom}L${right} ${top}`, 'y=-x': `M${left} ${top}L${right} ${bottom}`};
    const stride = bound > 8 ? 2 : 1;
    const ticks = Array.from({length: 2 * Math.floor(bound / stride) + 1}, (_, i) => (i - Math.floor(bound / stride)) * stride);
    const offender = answer && counterexample >= 0 ? project(image[counterexample]!) : null;
    return <figure className="max-w-[510px] space-y-1">
        <svg viewBox="0 0 405 309" className="block h-auto w-full rounded-md border border-slate-200 bg-slate-50"
            role="img" aria-label={answer ? 'Original and transformed polygon boundaries on the same grid' : 'Labeled original polygon and its proposed motion reference'}>
            {ticks.map(tick => {
                const [x, y] = project([tick, tick]);
                return <g key={tick} fontSize="10" fill="#435b6c">
                    <path d={`M${x} ${top}V${bottom}M${left} ${y}H${right}`} stroke="#d3dde6" />
                    {tick !== 0 && <><text x={x} y={bottom + 14} textAnchor="middle">{tick}</text>
                        <text x={left - 7} y={y + 3} textAnchor="end">{tick}</text></>}
                </g>;
            })}
            <path d={axes.x + axes.y} stroke="#526778" strokeWidth="1.25" />
            <g fontSize="12" fontWeight="bold" fill="#334155"><text x={right + 10} y={156}>x</text><text x={209} y={top - 6}>y</text></g>
            <polygon points={polygon(source)} fill="#cfe6f3" fillOpacity=".85" stroke="#1b5b81" strokeWidth="3" data-role="original-boundary" />
            {motion.kind === 'reflection'
                ? <path d={axes[motion.axis]} stroke="#6b3f89" strokeWidth="2" strokeDasharray="4 4" data-reference="mirror" />
                : <g data-reference="rotation-center"><circle cx="205" cy="152" r="3" fill="#6b3f89" />
                    <text x="212" y="146" fontSize="12" fill="#6b3f89">O</text></g>}
            {answer && <polygon points={polygon(image)} fill="none" stroke="#a3400c" strokeWidth="2.6"
                strokeDasharray="6 4" data-role="image-boundary" />}
            {source.map((point, index) => {
                const [x, y] = project(point);
                const length = Math.max(1, Math.hypot(point[0], point[1]));
                return <g key={name(index)}>
                    <circle cx={x} cy={y} r="3" fill="#1b5b81" />
                    <text x={x + 12 * point[0] / length} y={y - 12 * point[1] / length + 4}
                        textAnchor="middle" fill="#1b5b81" fontSize="13" fontWeight="bold"
                        stroke="#f8fafc" strokeWidth="2" paintOrder="stroke">{name(index)}</text>
                </g>;
            })}
            {offender && <g data-role="symmetry-counterexample"><circle cx={offender[0]} cy={offender[1]} r="4" fill="#a3400c" />
                <text x={offender[0] + 8} y={offender[1] - 8} fill="#a3400c" stroke="#f8fafc" strokeWidth="2" paintOrder="stroke"
                    fontSize="13" fontWeight="bold">{name(counterexample)}′</text></g>}
        </svg>
        <figcaption className="text-sm text-slate-700">Blue outline: original{answer ? '. Dashed orange outline: image.' : '.'}</figcaption>
    </figure>;
}

function BoundaryProof({trial, vertices, matches}: {trial: PlaneSymmetryTrial; vertices: number[]; matches: boolean}) {
    const {motions: [motion], stages: [source, image]} = trial;
    const absent = vertices.indexOf(-1);
    return <WorkedAnswer>
        <p>Coordinate rule: {coordinateRule(motion)}.</p>
        {matches ? <div data-role="symmetry-correspondence">
            <p>Vertex images: {vertices.map((vertex, i) => `${name(i)} → ${name(vertex)}`).join(', ')}.</p>
            <p>Edge images: {vertices.map((vertex, i) => {
                const next = (i + 1) % vertices.length;
                return name(i) + name(next) + ' → ' + name(vertex) + name(vertices[next]!);
            }).join(', ')}.</p>
            <p>Each original edge maps to an edge of the polygon. Every edge occurs in this correspondence, so the complete boundary coincides.</p>
        </div> : absent >= 0 ? <p data-role="symmetry-disproof">
            Vertex {name(absent)} at {formatPoint(source[absent]!)} maps to {formatPoint(image[absent]!)}.
            There is no original vertex at that point, so the proposed motion does not map the polygon onto itself.</p>
            : <p data-role="symmetry-disproof">The vertex locations alone match. At least one edge joins a pair that the original boundary does not join,
                so the proposed motion does not map the boundary onto itself.</p>}
    </WorkedAnswer>;
}

export function SymmetryMapJustificationCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isPlaneSymmetryMapProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected one exact rotation or reflection of a polygon boundary.');
    const [trial] = data.trials;
    const {vertices, sameBoundary} = tracePlaneSymmetry(trial);
    return <ExerciseCard title="Justify the proposed symmetry">
        <p>{describeMotion(trial.motions[0])}. Does the polygon map onto itself? Track the vertices and edges, or give one counterexample.</p>
        <SymmetryDiagram trial={trial} answer={isSolutionView} counterexample={vertices.indexOf(-1)} />
        {isSolutionView && <BoundaryProof trial={trial} vertices={vertices} matches={sameBoundary} />}
    </ExerciseCard>;
}

const View = withConfig(SymmetryMapJustificationViewSchema, SymmetryMapJustificationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
