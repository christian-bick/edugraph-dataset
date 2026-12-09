import type {ScaledVectorProblem} from '../../../types/problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

type Props = {data: ScaledVectorProblem; answer: boolean};
const pair = ([x, y]: readonly [number, number]) => `(${x}, ${y})`;
const scalarText = (c: number) => c < 0 ? `(${c})` : c;

function ScaledVectorDiagram({data, answer}: Props) {
    const [x, y] = data.vector;
    const [px, py] = data.product;
    const radius = Math.max(3, Math.ceil(Math.max(Math.abs(x), Math.abs(y), Math.abs(px), Math.abs(py))) + 1);
    const ticks = Array.from({length: 2 * radius + 1}, (_, i) => i - radius);
    const interval = 143 / radius;
    const X = (n: number) => 167 + n * interval;
    const Y = (n: number) => 163 - n * interval;
    return <svg viewBox="0 0 334 336" className="w-[360px] max-w-full" role="img"
        aria-label={answer ? 'The given vector and its scalar multiple on the same grid' : 'The given vector on a square grid'}>
        <defs>
            <marker id="original-head" markerWidth="7" markerHeight="7" refX="6.4" refY="3.5" orient="auto">
                <path d="M 0 0 L 7 3.5 L 0 7 z" fill="#1e40af" />
            </marker>
            <marker id="scaled-head" markerWidth="7" markerHeight="7" refX="6.4" refY="3.5" orient="auto">
                <path d="M 0 0 L 7 3.5 L 0 7 z" fill="#9d174d" />
            </marker>
        </defs>
        {ticks.map(n => <g key={n}>
            <line x1={X(n)} y1={Y(radius)} x2={X(n)} y2={Y(-radius)} stroke={n === 0 ? '#334155' : '#cbd5e1'} />
            <line x1={X(-radius)} y1={Y(n)} x2={X(radius)} y2={Y(n)} stroke={n === 0 ? '#334155' : '#cbd5e1'} />
            {n !== 0 && <>
                <text x={X(n)} y={Y(-radius) + 15} textAnchor="middle" fontSize="10">{n}</text>
                <text x={X(-radius) - 6} y={Y(n) + 4} textAnchor="end" fontSize="10">{n}</text>
            </>}
        </g>)}
        <text x={X(radius) + 5} y={Y(0) + 5} fontSize="13">x</text>
        <text x={X(0) - 5} y={Y(radius) - 6} fontSize="13">y</text>
        <line x1={X(0)} y1={Y(0)} x2={X(x)} y2={Y(y)} stroke="#1e40af" strokeWidth="4"
            markerEnd="url(#original-head)" />
        {answer && (data.direction === 'none'
            ? <circle cx={X(0)} cy={Y(0)} r="5" fill="#9d174d" />
            : <line x1={X(0)} y1={Y(0)} x2={X(px)} y2={Y(py)} stroke="#9d174d" strokeWidth="2"
                strokeDasharray="5 3" markerEnd="url(#scaled-head)" />)}
    </svg>;
}

export function ScaledVectorDrawTask({data, answer}: Props) {
    const orientation = data.direction === 'none' ? 'The zero vector is a point at the tail.'
        : `The ${data.direction === 'same' ? 'direction is preserved' : 'direction is reversed'} and the length is multiplied by ${Math.abs(data.scalar)}.`;
    return <ExerciseCard title="Draw the scalar multiple">
        <p>The solid arrow shows <strong>v</strong>. Draw {scalarText(data.scalar)}<strong>v</strong> on the same scale.</p>
        <ScaledVectorDiagram data={data} answer={answer} />
        {answer && <WorkedAnswer>
            <p>{data.direction === 'none' ? 'The magenta point' : 'The dashed magenta arrow'} shows the product.</p>
            <p>{orientation}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function ScaledVectorComponentsTask({data, answer}: Props) {
    const {vector, scalar, product} = data;
    return <ExerciseCard title="Find the scaled components">
        <p>Let <strong>v</strong> = {pair(vector)}. Compute {scalarText(scalar)}<strong>v</strong> component by component.</p>
        {answer && <WorkedAnswer>
            <p>{scalarText(scalar)}<strong>v</strong> = ({scalarText(scalar)} · {scalarText(vector[0])},
                {' '}{scalarText(scalar)} · {scalarText(vector[1])}) = {pair(product)}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function ScaledVectorMagnitudeTask({data, answer}: Props) {
    const {scalar, magnitude, productMagnitude} = data;
    return <ExerciseCard title="Find the scaled magnitude">
        <p>The magnitude of <strong>v</strong> is {magnitude}. Find the magnitude of {scalarText(scalar)}<strong>v</strong>.</p>
        {answer && <WorkedAnswer>
            <p>‖{scalarText(scalar)}<strong>v</strong>‖ = |{scalar}| · ‖<strong>v</strong>‖
                {' '}= {Math.abs(scalar)} · {magnitude} = {productMagnitude}.</p>
            <p>The absolute value of the scalar determines the length factor.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function ScaledVectorDirectionTask({data, answer}: Props) {
    const {vector, scalar, direction} = data;
    return <ExerciseCard title="Determine the direction of a scalar multiple">
        <p>The nonzero vector <strong>v</strong> points from the origin to {pair(vector)}.</p>
        <p>Give the direction of {scalarText(scalar)}<strong>v</strong> relative to <strong>v</strong>. Explain how you know.</p>
        {answer && <WorkedAnswer><p>The scalar is {scalar > 0 ? 'positive' : 'negative'},
            so the product points {direction === 'same' ? 'in the same direction as' : 'opposite to'} <strong>v</strong>.</p></WorkedAnswer>}
    </ExerciseCard>;
}
