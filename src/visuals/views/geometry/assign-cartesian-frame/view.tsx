import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isDenseArray, isSafeInteger} from '../../../../types/problem-guards/values.ts';
import {cartesianFrameCoordinates, type CoordinateFrameProblem} from '../../../../types/vector-coordinate-models.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {AssignCartesianFrameViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'assign-cartesian-frame';
type Payload = ViewRenderPayload<typeof id>;
type Edge = readonly [from: number, to: number];
const base: readonly Edge[] = [[0, 1], [1, 2], [2, 3], [3, 0]];
const box: readonly Edge[] = [...base, [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
const names = 'ABCDEFGH';

function DimensionedFigure({data}: {data: CoordinateFrameProblem}) {
    const planar = data.dimension === 2, left = 60, floor = 231;
    const width = data.width * 20, height = data.height * 19, depth = data.depth * 15, offset = data.depth * 6;
    const vertices = planar ? [[left, floor], [left + width, floor], [left + width, floor - height], [left, floor - height]]
        : [[left, floor], [left + width, floor], [left + width + depth, floor - offset], [left + depth, floor - offset],
            [left, floor - height], [left + width, floor - height], [left + width + depth, floor - offset - height], [left + depth, floor - offset - height]];
    const marks = planar ? [[left + width / 2, floor + 24, data.width], [left + width + 31, floor - height / 2, data.height]]
        : [[left + width / 2, floor + 24, data.width], [left - 28, floor - height / 2, data.height],
            [left + width + depth / 2 + 23, floor - offset / 2 + 13, data.depth]];
    return <svg viewBox="0 0 470 273" className="w-full max-w-[500px]" role="img" aria-label={planar ? 'Dimensioned rectangle without coordinate axes' : 'Dimensioned rectangular box without coordinate axes'}>
        {(planar ? base : box).map(([a, b]) => <line key={`${a}/${b}`} x1={vertices[a]![0]} y1={vertices[a]![1]} x2={vertices[b]![0]} y2={vertices[b]![1]}
            stroke="#1e3a8a" strokeWidth="2.5" strokeDasharray={!planar && (a === 3 || b === 3) ? '5 3' : undefined} />)}
        {vertices.map(([x, y], index) => <g key={names[index]}><circle cx={x} cy={y} r="3" fill="#1e3a8a" />
            <text x={x! + (index === 0 || index === 4 ? -15 : 10)} y={y! + (index < 2 ? 17 : -7)} fontSize="16" fontWeight="600" fill="#172554">{names[index]}</text></g>)}
        {marks.map(([x, y, value], index) => <text key={index} x={x} y={y} fill="#475569" fontSize="14" textAnchor="middle">{value} cm</text>)}
        {planar ? <>
            <path d={`M${left + 10} ${floor}v-10h-10`} fill="none" stroke="#1e3a8a" />
            <path d={`M${left + width - 10} ${floor}v-10h10`} fill="none" stroke="#1e3a8a" />
        </> : null}
    </svg>;
}

export function AssignCartesianFrameCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    validateProblemData(id, data, ['dimension', 'width', 'depth', 'height', 'coordinates']);
    const planar = data.dimension === 2;
    const {coordinates, width, depth, height} = data;
    if ((!planar && data.dimension !== 3) || ![width, depth, height].every(isSafeInteger)
        || width <= 0 || height <= 0 || (planar ? depth !== 0 : depth <= 0)
        || !isDenseArray(coordinates) || coordinates.length !== (planar ? 4 : 8)
        || !cartesianFrameCoordinates(data).every((point, index) => {
            const supplied = coordinates[index];
            return isDenseArray(supplied) && supplied.length === data.dimension && point.every((value, axis) => value === supplied[axis]);
        })) {
        throw new ViewValidationError(id, 'Expected one exact set of coordinates for the given dimensions and frame.');
    }
    return <ExerciseCard title="Choose a Cartesian frame">
        <p>{planar ? 'This rectangle has four right angles.' : 'All three edge directions of the rectangular box are mutually perpendicular.'}</p>
        <DimensionedFigure data={data} />
        <p>Choose an origin, name the perpendicular axes and their positive directions, and state your scale. Give consistent ordered {planar ? 'pairs' : 'triples'} for all labelled vertices.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>One possible frame has origin A and one coordinate unit per centimetre. Positive x points from A toward B, positive y from A toward D{planar ? '.' : ', and positive z from A toward E.'}</p>
            <div className="grid grid-cols-2 gap-2 font-mono sm:grid-cols-4">{coordinates.map((point, index) => <p key={names[index]}>{names[index]} ({point.join(', ')})</p>)}</div>
            <p>Other choices of origin and perpendicular axis directions are valid when the coordinates follow the same frame and scale.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(AssignCartesianFrameViewSchema, AssignCartesianFrameCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
