import {useId} from 'react';
import type {PlaneMotion, PlaneCoordinatePair, PlaneReflectionAxis} from '../../../types/geometry-problems.ts';

const pointName = (index: number) => 'ABCD'[index];
export const formatPoint = ([x, y]: PlaneCoordinatePair) => `(${x}, ${y})`;
export const pointList = (points: readonly PlaneCoordinatePair[]) =>
    points.map((point, index) => `${pointName(index)} ${formatPoint(point)}`).join(' · ');

const reflectionLabels: Record<PlaneReflectionAxis, string> = {
    x: 'the x-axis', y: 'the y-axis', 'y=x': 'the line y = x', 'y=-x': 'the line y = −x'
};
const reflectionRules: Record<PlaneReflectionAxis, string> = {
    x: '(x, −y)', y: '(−x, y)', 'y=x': '(y, x)', 'y=-x': '(−y, −x)'
};
const reflectionEffects: Record<PlaneReflectionAxis, string> = {
    x: 'Keep the x-coordinate and reverse the sign of the y-coordinate.',
    y: 'Reverse the sign of the x-coordinate and keep the y-coordinate.',
    'y=x': 'Swap the x- and y-coordinates.',
    'y=-x': 'Swap the x- and y-coordinates and reverse both signs.'
};

export function describeMotion(motion: PlaneMotion): string {
    switch (motion.kind) {
        case 'translation': return `Translate by ${formatPoint(motion.offset)}`;
        case 'rotation': return `Rotate ${90 * motion.quarterTurns}° counterclockwise about the origin`;
        case 'reflection': return `Reflect across ${reflectionLabels[motion.axis]}`;
        case 'dilation': return `Dilate about the origin with scale factor ${motion.scale}`;
    }
}

const offsetCoordinate = (axis: 'x' | 'y', change: number) => change === 0 ? axis
    : `${axis} ${change > 0 ? '+' : '−'} ${Math.abs(change)}`;

export function coordinateRule(motion: PlaneMotion): string {
    switch (motion.kind) {
        case 'translation': return `(x, y) → (${offsetCoordinate('x', motion.offset[0])}, ${offsetCoordinate('y', motion.offset[1])})`;
        case 'rotation': return motion.quarterTurns === 1 ? '(x, y) → (−y, x)'
            : motion.quarterTurns === 2 ? '(x, y) → (−x, −y)' : '(x, y) → (y, −x)';
        case 'reflection': return `(x, y) → ${reflectionRules[motion.axis]}`;
        case 'dilation': return `(x, y) → (${motion.scale}x, ${motion.scale}y)`;
    }
}

export function explainCoordinateEffect(motion: PlaneMotion): string {
    switch (motion.kind) {
        case 'translation': return `Add the horizontal offset ${motion.offset[0]} to x and the vertical offset ${motion.offset[1]} to y.`;
        case 'reflection': return reflectionEffects[motion.axis];
        case 'dilation': return `Multiply both coordinates by ${motion.scale}. The origin stays fixed.`;
        case 'rotation':
            if (motion.quarterTurns === 1) return 'The new x-coordinate is the opposite of the old y-coordinate. The new y-coordinate is the old x-coordinate.';
            if (motion.quarterTurns === 2) return 'Reverse the sign of both coordinates.';
            return 'The new x-coordinate is the old y-coordinate. The new y-coordinate is the opposite of the old x-coordinate.';
    }
}

type Shape = 'line' | 'parallel' | 'segment' | 'angle' | 'polygon';

export function MotionDiagram({points, shape, axes = true, unit = 8, label, names, showDegrees = false, mirror, blank = false, markOrigin = false}: {
    points: readonly PlaneCoordinatePair[];
    shape: Shape;
    axes?: boolean;
    unit?: number;
    label: string;
    names?: readonly string[];
    showDegrees?: boolean;
    mirror?: PlaneReflectionAxis;
    blank?: boolean;
    markOrigin?: boolean;
}) {
    const arrow = useId();
    const project = ([x, y]: PlaneCoordinatePair) => [120 + x * unit, 120 - y * unit] as const;
    const average = (axis: 0 | 1) => points.reduce((sum, point) => sum + point[axis], 0) / points.length;
    const center = project([average(0), average(1)]);
    const segments = shape === 'parallel' ? [[0, 1], [2, 3]]
        : shape === 'angle' ? [[0, 1], [1, 2]]
        : shape === 'line' || shape === 'segment' ? [[0, points.length - 1]]
        : points.map((_, i) => [i, (i + 1) % points.length]);
    const infinite = shape === 'line' || shape === 'parallel';
    const stroke = '#1d4ed8';
    return <figure className="min-w-0 flex-1 text-center">
        <figcaption className="mb-1 font-semibold">{label}</figcaption>
        <svg viewBox="0 -16 264 256" role="img" aria-label={label} className="w-full rounded-lg border border-slate-200 bg-slate-50">
            <defs>
                <marker id={arrow} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M0 0L8 4L0 8Z" fill={stroke}/>
                </marker>
            </defs>
            {axes && Array.from({length: 2 * Math.floor(102 / unit) + 1}, (_, index) => {
                const step = index - Math.floor(102 / unit);
                const [x, y] = project([step, step]);
                return <g key={step}>
                    <line x1={x} y1="16" x2={x} y2="224" stroke="#cbd5e1" strokeWidth=".6"/>
                    <line x1="18" y1={y} x2="224" y2={y} stroke="#cbd5e1" strokeWidth=".6"/>
                    {step % (unit < 7 ? 4 : 2) === 0 && <>
                        <text x={x} y="235" fontSize="9" textAnchor="middle" fill="#334155">{step}</text>
                        <text x="15" y={y + 3} fontSize="9" textAnchor="end" fill="#334155">{step}</text>
                    </>}
                </g>;
            })}
            {axes && <g stroke="#334155" strokeWidth="1.6">
                <path d="M18 120H240 M120 4V224"/>
                <g fontSize="11" fontWeight="bold" stroke="none"><text x="246" y="124">x</text><text x="120" y="-3" textAnchor="middle">y</text></g>
            </g>}
            {(mirror === 'y=x' || mirror === 'y=-x') && <path
                d={mirror === 'y=x' ? 'M18 222L222 18' : 'M18 18L222 222'}
                fill="none" stroke="#a16207" strokeWidth="1.75" strokeDasharray="5 4"/>}
            {showDegrees && (() => {
                const [x, y] = project(points[1]!);
                return <g>
                    <circle cx={x} cy={y} r={34} fill="white" fillOpacity=".75" stroke="#64748b" strokeDasharray="2 2"/>
                    {Array.from({length: 8}, (_, step) => {
                        const theta = step * Math.PI / 4;
                        const dx = Math.cos(theta), dy = -Math.sin(theta);
                        // Keep the numbers near their ticks and clear of rays drawn along those ticks.
                        const labelAngle = theta + Math.PI / 14;
                        return <g key={step}>
                            <line x1={x + 26 * dx} y1={y + 26 * dy} x2={x + 34 * dx} y2={y + 34 * dy} stroke="#64748b"/>
                            <text x={x + 45 * Math.cos(labelAngle)} y={y - 45 * Math.sin(labelAngle) + 3}
                                fontSize="8" textAnchor="middle" paintOrder="stroke" stroke="#f8fafc" strokeWidth="2">{step * 45}°</text>
                        </g>;
                    })}
                </g>;
            })()}
            {markOrigin && <g><circle cx={120} cy={120} r={3} fill="#b45309"/><text x={126} y={116} fontSize={11} fill="#92400e">O</text></g>}
            {!blank && segments.map(([i, j]) => {
                const start = project(points[i!]!), end = project(points[j!]!);
                const dx = end[0] - start[0], dy = end[1] - start[1];
                const extra = infinite ? 15 / Math.hypot(dx, dy) : 0;
                return <line key={i + '-' + j} x1={start[0] - dx * extra} y1={start[1] - dy * extra}
                    x2={end[0] + dx * extra} y2={end[1] + dy * extra} stroke={stroke} strokeWidth="2.7"
                    markerStart={infinite ? `url(#${arrow})` : undefined} markerEnd={infinite ? `url(#${arrow})` : undefined}/>;
            })}
            {!blank && points.map((point, index) => {
                const [x, y] = project(point);
                const dx = x - center[0], dy = y - center[1];
                const distance = Math.hypot(dx, dy);
                const outwardX = distance > 0 ? dx / distance : 0, outwardY = distance > 0 ? dy / distance : -1;
                return <g key={pointName(index)}>
                    <circle cx={x} cy={y} r={3.5} fill={stroke}/>
                    <text x={x + 12 * outwardX} y={y + 12 * outwardY + 4}
                        textAnchor="middle" fontSize="12" fontWeight="bold" fill="#172554"
                        paintOrder="stroke" stroke="#f8fafc" strokeWidth="3" strokeLinejoin="round">{names?.[index] ?? pointName(index)}</text>
                </g>;
            })}
        </svg>
    </figure>;
}
