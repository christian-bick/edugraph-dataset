import {useId} from 'react';
import {createRoot} from 'react-dom/client';
import type {PlaneCoordinatePair} from '../../../../types/geometry-problems.ts';
import {classifyLinePosition, type LabelledLine, lineMeetingPoint, type LinePosition} from '../../../../types/line-position.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {DescribeLinePositionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'describe-line-position';
const pointAt = (line: LabelledLine, amount: number): PlaneCoordinatePair =>
    [line.through[0] + amount * line.direction[0], line.through[1] + amount * line.direction[1]];
const xAt = (x: number) => 215 + 15 * x;
const yAt = (y: number) => 135 - 15 * y;
const project = ([x, y]: PlaneCoordinatePair): string => `${xAt(x)},${yAt(y)}`;
const color = ['#1e40af', '#9a3412'] as const;

function lineLabelPoint(line: LabelledLine, index: number): PlaneCoordinatePair {
    const [dx, dy] = line.direction;
    const [x, y] = line.through;
    const parameterBounds = (coordinate: number, direction: number, extent: number) => {
        if (direction === 0) return [-Infinity, Infinity] as const;
        const ends = [(-extent - coordinate) / direction, (extent - coordinate) / direction];
        return [Math.min(...ends), Math.max(...ends)] as const;
    };
    const [minX, maxX] = parameterBounds(x, dx, 11);
    const [minY, maxY] = parameterBounds(y, dy, 7);
    const desired = Math.min(7 / Math.abs(dx), 4.5 / Math.abs(dy)) * (index ? -1 : 1);
    return pointAt(line, Math.max(minX, minY, Math.min(maxX, maxY, desired)));
}

function PairOfLines({position, answer}: {position: LinePosition; answer: boolean}) {
    const clip = useId();
    const intersection = lineMeetingPoint(position.first, position.second);
    const rightAngle = intersection && position.kind === 'perpendicular' ? (() => {
        const [u, v] = position.first.direction;
        const [a, b] = position.second.direction;
        const firstStep = [u / Math.hypot(u, v), v / Math.hypot(u, v)];
        const secondStep = [a / Math.hypot(a, b), b / Math.hypot(a, b)];
        const add = (i: number, j: number): PlaneCoordinatePair =>
            [intersection[0] + i * firstStep[0]! + j * secondStep[0]!, intersection[1] + i * firstStep[1]! + j * secondStep[1]!];
        return [add(1, 0), add(1, 1), add(0, 1)];
    })() : [];
    return <svg viewBox="0 0 430 270" className="block h-auto w-full max-w-[500px] rounded-lg border border-slate-300 bg-white"
        role="img" aria-label="Two named straight lines drawn on a square grid">
        <defs><clipPath id={clip}><rect x="18" y="12" width="394" height="246" /></clipPath></defs>
        <g clipPath={`url(#${clip})`}>
            {Array.from({length: 27}, (_, index) => {
                const step = index - 13;
                return <path key={index} d={`M${xAt(step)} 12V258 M18 ${yAt(step)}H412`} stroke="#e2e8f0" />;
            })}
            {[position.first, position.second].map((line, index) => {
                const [x, y] = lineLabelPoint(line, index);
                const baseline = yAt(y) + (yAt(y) < 44 ? 19 : -7);
                return <g key={line.name}>
                    <polyline points={[pointAt(line, -30), pointAt(line, 30)].map(project).join(' ')}
                        fill="none" stroke={color[index]} strokeWidth="2.8" />
                    <text x={xAt(x)} y={baseline} fill={color[index]} fontSize="18" textAnchor="middle"
                        paintOrder="stroke" stroke="white" strokeWidth="3" fontWeight="bold">{line.name}</text>
                </g>;
            })}
            {answer && rightAngle.length > 0 && <polyline data-role="right-angle" points={rightAngle.map(project).join(' ')} fill="none" stroke="#334155" strokeWidth="1.5" />}
            {answer && intersection && <g><circle cx={xAt(intersection[0])} cy={yAt(intersection[1])} r="4" fill="#047857" />
                <text x={xAt(intersection[0]) - 7} y={yAt(intersection[1]) - 10} textAnchor="end" fill="#065f46"
                    fontSize="15" paintOrder="stroke" stroke="white" strokeWidth="3">P</text></g>}
        </g>
    </svg>;
}

export function DescribeLinePositionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {position} = payload.problem.data;
    if (!position || classifyLinePosition(position.first, position.second) !== position.kind) {
        throw new ViewValidationError(VIEW_ID, 'Expected two named lines with a verifiable relative position.');
    }
    const names = `Lines ${position.first.name} and ${position.second.name}`;
    const answer = position.kind === 'parallel' ? `${names} are parallel. They run in the same direction and stay a fixed distance apart, so they never meet.`
        : position.kind === 'perpendicular' ? `${names} are perpendicular. They meet at P and form a right angle.`
        : `${names} intersect at P. Their directions are different, and the angle where they meet is not a right angle.`;
    return <ExerciseCard title="Describe the position of two lines">
        <p>Identify the two lines. Explain whether they meet and describe their relationship.</p>
        <PairOfLines position={position} answer={payload.isSolutionView} />
        {payload.isSolutionView && <WorkedAnswer><p>{answer}</p></WorkedAnswer>}
    </ExerciseCard>;
}

const DescribeLinePosition = withConfig(DescribeLinePositionViewSchema, DescribeLinePositionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<DescribeLinePosition payload={payload} />);
};
