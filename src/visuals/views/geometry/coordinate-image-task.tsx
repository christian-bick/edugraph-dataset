import type {PlaneCoordinatePair, PlaneMotion} from '../../../types/geometry-problems.ts';
import {transformPoint} from '../../../types/plane-motion-math.ts';
import type {PlaneTransformationProblem} from '../../../types/problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {formatPoint} from './plane-motion-rendering.tsx';

export const vertexName = (index: number): string => String.fromCharCode(65 + index);

export function imageTrial(viewId: string, data: PlaneTransformationProblem) {
    const trial = data?.trials?.[0];
    const motion = trial?.motions?.[0];
    const source = trial?.stages?.[0];
    const image = trial?.stages?.[1];
    if (data?.kind !== 'plane-transformation-relations' || data.relation !== 'coordinates' || trial?.motions.length !== 1
        || !motion || !source || !image || source.length !== 3 || source.length !== image.length) {
        throw new ViewValidationError(viewId, 'Expected one stated coordinate transformation with corresponding triangle vertices.');
    }
    return {motion, source, image};
}

export function imageCommand(motion: PlaneMotion): string {
    switch (motion.kind) {
        case 'dilation': return `Dilate(${motion.scale}, O)`;
        case 'rotation': return `Rotate(${motion.quarterTurns * 90}°, O)`;
        case 'reflection': return `Reflect(${motion.axis === 'x' || motion.axis === 'y' ? motion.axis + '-axis' : motion.axis})`;
        case 'translation': return `Translate(${formatPoint(motion.offset)})`;
    }
}

export function enteredPoints(inputs: readonly string[]): readonly PlaneCoordinatePair[] | undefined {
    const points = inputs.map(input => {
        const pair = input.trim().replace(/^\((.*)\)$/, '$1');
        const [, x, y] = pair.match(/^\s*(-?\d{1,2})\s*,\s*(-?\d{1,2})\s*$/) ?? [];
        return x !== undefined && y !== undefined ? [Number(x), Number(y)] as const : undefined;
    });
    return points.every(point => point !== undefined) && new Set(points.map(formatPoint)).size === points.length
        ? points : undefined;
}

export function applyCoordinateImage(points: readonly PlaneCoordinatePair[], motion: PlaneMotion) {
    return points.map(point => transformPoint(point, motion));
}

const colors = {source: '#1e40af', image: '#166534', center: '#9a3412'};

export function CoordinateImageGrid({source, image, motion, rays = false, bound}: {
    source: readonly PlaneCoordinatePair[];
    image?: readonly PlaneCoordinatePair[];
    motion: PlaneMotion;
    rays?: boolean;
    bound: number;
}) {
    const half = 145;
    const step = half / bound;
    const pointX = (x: number) => 164 + x * step;
    const pointY = (y: number) => 164 - y * step;
    const polygon = (points: readonly PlaneCoordinatePair[], output: boolean) => {
        const center = points.reduce(([x, y], [a, b]) => [x + a / points.length, y + b / points.length] as const, [0, 0] as PlaneCoordinatePair);
        const color = colors[output ? 'image' : 'source'];
        return <g data-role={output ? 'transformed-figure' : 'source-figure'}>
            <polygon points={points.map(([x, y]) => `${pointX(x)},${pointY(y)}`).join(' ')}
                fill={color} fillOpacity=".08" stroke={color} strokeWidth="2" />
            {points.map(([x, y], index) => {
                const horizontal = x < center[0] ? -1 : 1;
                const shared = output && source.some(([a, b]) => a === x && b === y);
                const vertical = shared || y < center[1] ? 1 : -1;
                return <g key={vertexName(index)}>
                    <circle cx={pointX(x)} cy={pointY(y)} r="3" fill={color} />
                    <text x={pointX(x) + horizontal * 7} y={pointY(y) + vertical * 8 + 4}
                        textAnchor={horizontal < 0 ? 'end' : 'start'} stroke="white" strokeWidth="2.5" paintOrder="stroke"
                        fill={color} fontSize="13" fontWeight="bold">{vertexName(index)}{output ? '′' : ''}</text>
                </g>;
            })}
        </g>;
    };
    const mirror = motion.kind === 'reflection' ? motion.axis : '';
    const mirrorPath = mirror === 'x' ? 'M19 164H309' : mirror === 'y' ? 'M164 19V309'
        : mirror === 'y=x' ? 'M19 309L309 19' : 'M19 19L309 309';
    const centerShown = motion.kind === 'dilation' || motion.kind === 'rotation';
    const markEvery = bound > 10 ? 5 : 2;
    return (
        <svg viewBox="0 0 328 330" className="block h-auto w-full max-w-[410px] rounded-lg border border-slate-300 bg-white"
            role="img" aria-label="Coordinate grid showing the labelled figure">
            {Array.from({length: 2 * bound + 1}, (_, index) => {
                const n = index - bound;
                return <g key={n}>
                    <path d={`M${pointX(n)} 19V309 M19 ${pointY(n)}H309`} stroke="#dbe4ed" strokeWidth=".7" />
                    {n !== 0 && n % markEvery === 0 && <>
                        <text x={pointX(n)} y="324" fill="#334155" textAnchor="middle" fontSize="10">{n}</text>
                        <text x="15" y={pointY(n) + 4} fill="#334155" textAnchor="end" fontSize="10">{n}</text>
                    </>}
                </g>;
            })}
            <path d="M19 164H309 M164 19V309" stroke="#334155" strokeWidth="1.5" />
            <text x="313" y="160" fontSize="12">x</text>
            <text x="170" y="15" fontSize="12">y</text>
            {mirror && <path d={mirrorPath} stroke={colors.center} strokeDasharray="5 4" strokeWidth="2" />}
            {rays && source.map(([x, y], index) => {
                const [u, v] = image?.[index] ?? [x, y];
                const [rayX, rayY] = Math.hypot(u, v) > Math.hypot(x, y) ? [u, v] : [x, y];
                return <line key={vertexName(index)} x1={164} y1={164} x2={pointX(rayX)} y2={pointY(rayY)}
                    stroke={colors.center} strokeOpacity=".7" strokeDasharray="4 4" data-role="dilation-ray" />;
            })}
            {polygon(source, false)}
            {image && polygon(image, true)}
            {centerShown && <g fill={colors.center}><circle cx="164" cy="164" r="3.5" />
                <text x="171" y="176" fontSize="12" stroke="white" strokeWidth="2" paintOrder="stroke">O</text></g>}
        </svg>
    );
}
