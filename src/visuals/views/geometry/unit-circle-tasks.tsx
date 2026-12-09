import {useId} from 'react';
import type {UnitCircleProblem} from '../../../types/problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

type Props = {data: UnitCircleProblem; answer: boolean};
const names = {sine: 'sin', cosine: 'cos', tangent: 'tan'} as const;
const pointName = {sine: 'the vertical coordinate', cosine: 'the horizontal coordinate',
    tangent: 'the vertical coordinate divided by the horizontal coordinate'} as const;

function piText(twelfths: number): string {
    let a = Math.abs(twelfths), b = 12;
    while (b !== 0) [a, b] = [b, a % b];
    if (twelfths === 0) return '0';
    const numerator = Math.abs(twelfths) / a, denominator = 12 / a;
    return `${twelfths < 0 ? '−' : ''}${numerator === 1 ? '' : numerator}π${denominator === 1 ? '' : `/${denominator}`}`;
}

function Circle({data, compare = false}: {data: UnitCircleProblem; compare?: boolean}) {
    const arrow = useId();
    const X = (x: number) => 151 + 103 * x, Y = (y: number) => 134 - 103 * y;
    const [u, v] = data.endpoint, [p, q] = data.referenceEndpoint;
    const angle = data.inputTwelfths * Math.PI / 12;
    const directed = data.relation === 'radian' || data.relation === 'extension';
    const arc = Array.from({length: 97}, (_, index) => {
        const t = angle * index / 96;
        const radius = data.relation === 'radian' ? 1 : 0.85;
        return `${X(radius * Math.cos(t))},${Y(radius * Math.sin(t))}`;
    });
    const sameEndpoint = compare && Math.hypot(u - p, v - q) < 1e-8;
    return <svg viewBox="0 0 307 268" className="w-[355px] max-w-full" role="img"
        aria-label="Unit circle with its directed angle and labeled terminal points">
        <defs><marker id={arrow} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M 0 0 L 7 3.5 L 0 7 Z" fill="#9d174d" />
        </marker></defs>
        <line x1="25" y1={Y(0)} x2="280" y2={Y(0)} stroke="#94a3b8" />
        <line x1={X(0)} y1="13" x2={X(0)} y2="253" stroke="#94a3b8" />
        <circle cx={X(0)} cy={Y(0)} r="103" fill="none" stroke="#334155" strokeWidth="1.5" />
        <line x1={X(0)} y1={Y(0)} x2={X(1)} y2={Y(0)} stroke="#334155" strokeWidth="2" />
        <text x={X(1) + 10} y={Y(0) + 3} fontSize="12">(1, 0)</text>
        {directed && <polyline points={arc.join(' ')} stroke="#9d174d" strokeWidth="3" fill="none" markerEnd={`url(#${arrow})`} />}
        {compare && !sameEndpoint && <g>
            <line x1={X(0)} y1={Y(0)} x2={X(p)} y2={Y(q)} stroke="#1e40af" strokeWidth="2" />
            <circle cx={X(p)} cy={Y(q)} r="4" fill="#1e40af" />
            <text x={X(p) + 6} y={Y(q) - 6} fill="#1e40af" fontSize="14">P</text>
        </g>}
        <line x1={X(0)} y1={Y(0)} x2={X(u)} y2={Y(v)} stroke="#9d174d" strokeWidth="2" />
        <circle cx={X(u)} cy={Y(v)} r="4" fill="#9d174d" />
        <text x={X(u) + (u > 0.85 ? -12 : 7)} y={Y(v) - 7} fill="#9d174d" fontSize="14">
            {sameEndpoint ? 'P = P′' : compare ? 'P′' : 'P'}
        </text>
    </svg>;
}

export function UnitCircleRadianInterpretationTask({data, answer}: Props) {
    const length = piText(data.inputTwelfths);
    return <ExerciseCard title="Interpret the radian measure of the angle">
        <Circle data={data} />
        <p>The circle’s radius is 1. The marked arc from (1, 0) to P has length {length}. What is the angle in radians?
            Explain how arc length and radius determine it.</p>
        {answer && <WorkedAnswer><p>For arc length s on a circle of radius r, the radian measure is s/r.
            Here s = {length} and r = 1, so the angle is {length} radians.</p></WorkedAnswer>}
    </ExerciseCard>;
}

export function UnitCircleExtensionExplanationTask({data, answer}: Props) {
    const {function: fn, inputTwelfths} = data;
    const name = names[fn];
    const excluded = fn === 'tangent';
    return <ExerciseCard title={`Define ${fn} beyond acute angles`}>
        <Circle data={data} />
        <p>Start at (1, 0) and turn through θ = {piText(inputTwelfths)} radians. Use the terminal point
            P = (u, v) to define {name}(θ). Describe the domain for real directed angles.</p>
        {answer && <WorkedAnswer>
            <p>A positive angle turns counterclockwise and a negative angle turns clockwise. Every full turn brings the ray
                back to the same direction. At the endpoint, {name}(θ) is {pointName[fn]}.</p>
            <p>{excluded ? 'For tangent, exclude θ = π/2 + kπ for integer k because u = 0 there.'
                : 'Every real angle gives a terminal point, so the domain is all real numbers.'}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const transform = {
    'π − x': {coordinates: '(−u, v)', detail: 'reflection in the vertical axis'},
    '2π − x': {coordinates: '(u, −v)', detail: 'reflection in the horizontal axis'},
    'π + x': {coordinates: '(−u, −v)', detail: 'a half-turn about the origin'}
} as const;

export function UnitCircleAngleReductionTask({data, answer}: Props) {
    const {function: fn} = data;
    const expr = data.expression === 'π + x' || data.expression === '2π − x' ? data.expression : 'π − x';
    const {coordinates, detail} = transform[expr];
    const negative = expr === 'π − x' ? fn !== 'sine' : expr === '2π − x' ? fn !== 'cosine' : fn !== 'tangent';
    const name = names[fn];
    return <ExerciseCard title="Express the transformed angle’s value">
        <Circle data={data} compare />
        <p>Let P = (u, v) be the terminal point for x. The terminal point P′ is reached at {expr}.
            Describe the geometric transformation and rewrite {name}({expr}) using {name}(x).</p>
        {answer && <WorkedAnswer>
            <p>The points are related by {detail}. The new coordinates are {coordinates}.</p>
            <p>Read {pointName[fn]} at the new point. This gives {name}({expr}) = {negative ? '−' : ''}{name}(x)
                {fn === 'tangent' ? ' whenever tangent is defined' : ''}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function UnitCirclePropertyExplanationTask({data, answer}: Props) {
    const fn = data.function, name = names[fn];
    const period = data.relation === 'period';
    const angle = period ? fn === 'tangent' ? 'x + π' : 'x + 2π' : '−x';
    const newPoint = period ? fn === 'tangent' ? '(−u, −v)' : '(u, v)' : '(u, −v)';
    return <ExerciseCard title={period ? `Explain why ${fn} repeats` : `Explain the parity of ${fn}`}>
        <Circle data={data} compare />
        <p>Let P = (u, v) be the terminal point for x and P′ the terminal point for {angle}.
            Use the coordinate relationship to derive an equation relating {name}({angle}) to {name}(x).
            {fn === 'tangent' ? ' State the domain restriction.' : ''}</p>
        {answer && <WorkedAnswer>
            <p>{period ? fn === 'tangent' ? 'A half-turn reverses both coordinates.' : 'A full turn returns to the same point.'
                : 'Reversing the directed angle reflects the point across the horizontal axis.'}
                {' '}The new coordinates are {newPoint}.</p>
            <p>Using {pointName[fn]}, {name}({angle}) = {!period && fn !== 'cosine' ? '−' : ''}{name}(x).
                {fn === 'tangent' ? ' This applies whenever x is not π/2 plus an integer multiple of π.' : ''}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
