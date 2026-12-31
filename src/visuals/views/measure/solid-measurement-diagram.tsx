import type {ReactNode} from 'react';
import type {SolidMeasurementGeometry} from '../../../types/solid-measurement-scene.ts';
import {type Point, polygonPoints, prismViewport, projectCubeCorner} from './volume-unit-cube-helpers.ts';
import {type SolidMeasurementWorkspace, type SolidReference, solidReferenceLabels} from './solid-measurement-workspace.ts';

type Polyhedron = Extract<SolidMeasurementGeometry, {figure: 'rectangular-prism' | 'square-pyramid'}>;
type CurvedSolid = Exclude<SolidMeasurementGeometry, Polyhedron>;
type SolidDrawing = Readonly<{
    width: number;
    height: number;
    lines: ReactNode;
    markers: readonly (readonly [SolidReference, Point])[];
}>;

const guide = '#64748b';
const outline = '#334155';
const surfaceFill = '#fcd9ad';
const interiorFill = '#bfdbfe';
const sectionFill = '#60a5fa';

function polyhedronDrawing(geometry: Polyhedron, state: SolidMeasurementWorkspace): SolidDrawing {
    const pyramid = geometry.figure === 'square-pyramid';
    const bounds = {columns: pyramid ? geometry.side : geometry.width,
        rows: pyramid ? geometry.side : geometry.depth, layers: geometry.height};
    const {columns: w, rows: d, layers: h} = bounds;
    const {width, height} = prismViewport(bounds);
    const p = (x: number, y: number, z: number) => projectCubeCorner(bounds, x, y, z);
    const layer = (z: number) => [p(0, 0, z), p(w, 0, z), p(w, d, z), p(0, d, z)] as const;
    const base = layer(0);
    const top = layer(h);
    const center = p(w / 2, d / 2, 0);
    const apex = p(w / 2, d / 2, h);
    const heightPoint = pyramid ? apex : top[2];
    const surface = state.selectedObject === 'surface';
    const interior = state.selectedObject === 'interior';
    const fill = surface ? surfaceFill : interior ? interiorFill : '#e2e8f0';
    const second = surface ? '#fbd4a8' : interior ? '#91c5fa' : '#cbd5e1';
    const faces = pyramid ? [[base[1], base[2], apex], [base[2], base[3], apex]]
        : [[base[1], base[2], top[2], top[1]], [base[2], base[3], top[3], top[2]], top];
    const section = pyramid ? [p(w / 4, d / 4, h / 2), p(3 * w / 4, d / 4, h / 2),
        p(3 * w / 4, 3 * d / 4, h / 2), p(w / 4, 3 * d / 4, h / 2)] : layer(h / 2);
    const verticalStart = pyramid ? center : base[2];
    const slantStart = p(w, d / 2, 0);
    const measureSlant = pyramid && surface;
    const measuredStart = measureSlant ? slantStart : verticalStart;

    return {width, height, markers: [['base', p(w / 2, d / 2, 0)], [pyramid ? 'apex' : 'height', heightPoint]], lines: <>
        <polygon points={polygonPoints(base)} fill="none" stroke={guide} strokeWidth="1.5" strokeDasharray="5 5" />
        {!state.constructed && <path d={`M ${verticalStart.x} ${verticalStart.y} L ${heightPoint.x} ${heightPoint.y}`}
            stroke={guide} strokeWidth="1.5" strokeDasharray="5 5" />}
        {state.constructed && <g data-role="constructed-solid">
            {faces.map((points, index) => <polygon key={index} points={polygonPoints(points)} fill={index === 0 ? second : fill}
                fillOpacity={interior ? .55 : 1} stroke={surface ? '#a64b0b' : outline} strokeWidth={surface ? 2.4 : 1.5} />)}
            {interior && <polygon points={polygonPoints(section)} fill={sectionFill} fillOpacity=".45"
                stroke="#1d4ed8" strokeDasharray="5 4" data-role="interior-section" />}
            {state.dimensions && <line x1={measuredStart.x} y1={measuredStart.y} x2={heightPoint.x} y2={heightPoint.y}
                stroke="#166534" strokeDasharray="5 4" strokeWidth="2.3" />}
        </g>}
    </>};
}

function curvedDrawing(geometry: CurvedSolid, state: SolidMeasurementWorkspace): SolidDrawing {
    const width = 490;
    const height = 254;
    const cx = width / 2;
    const sphere = geometry.figure === 'sphere';
    const cylinder = geometry.figure === 'cylinder';
    const r = geometry.radius;
    const h = sphere ? 2 * r : geometry.height;
    const scale = Math.min((width - 72) / (2 * r), (height - 44) / (h + (sphere ? 0 : r * .48)));
    const rx = r * scale;
    const ry = rx * .24;
    const top = height / 2 - h * scale / 2;
    const bottom = height / 2 + h * scale / 2;
    const mid = height / 2;
    const left = cx - rx;
    const right = cx + rx;
    const surface = state.selectedObject === 'surface';
    const interior = state.selectedObject === 'interior';
    const fill = surface ? surfaceFill : interior ? interiorFill : '#e2e8f0';
    const stroke = surface ? '#a64b0b' : outline;
    const markers: SolidDrawing['markers'] = sphere ? [['center', {x: cx, y: mid}], ['radius-point', {x: right, y: mid}]]
        : [['base', {x: cx, y: bottom}], [cylinder ? 'height' : 'apex', {x: cx, y: top}]];
    const body = cylinder ? `M ${left} ${top} V ${bottom} A ${rx} ${ry} 0 0 0 ${right} ${bottom} V ${top} Z`
        : `M ${cx} ${top} L ${left} ${bottom} A ${rx} ${ry} 0 0 0 ${right} ${bottom} Z`;

    return {width, height, markers, lines: <>
        <g aria-label="Two-centimetre reference scale" data-role="construction-scale">
            <path d={`M 15 ${height - 15} h ${2 * scale} m ${-2 * scale} -4 v 8 m ${2 * scale} -8 v 8`}
                fill="none" stroke={outline} strokeWidth="1.5" />
            <text x={15 + scale} y={height - 24} textAnchor="middle" fill={outline} fontSize="12">2 cm</text>
        </g>
        {!state.constructed && (sphere ? <line x1={cx} x2={right} y1={mid} y2={mid} stroke={guide} strokeDasharray="5 5" />
            : <>
                <ellipse cx={cx} cy={bottom} rx={rx} ry={ry} fill="none" stroke={guide} strokeDasharray="5 5" />
                <line x1={cx} x2={cx} y1={top} y2={bottom} stroke={guide} strokeDasharray="5 5" />
            </>)}
        {state.constructed && <g data-role="constructed-solid">
            {sphere ? <circle cx={cx} cy={mid} r={rx} fill={fill} stroke={stroke} strokeWidth="2" />
                : <path d={body} fill={fill} stroke={stroke} strokeWidth="2" />}
            {cylinder && <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill={surface ? '#fbe9d1' : '#f8fafc'} stroke={stroke} strokeWidth="1.8" />}
            {sphere && !interior && <ellipse cx={cx} cy={mid} rx={rx} ry={ry} fill="none" stroke={stroke} strokeDasharray="5 5" />}
            {interior && <ellipse cx={cx} cy={mid} rx={sphere || cylinder ? rx : rx / 2} ry={sphere || cylinder ? ry : ry / 2}
                fill={sectionFill} fillOpacity=".55" stroke="#1d4ed8" strokeDasharray="5 4" data-role="interior-section" />}
            {state.dimensions && <g stroke="#166534" strokeDasharray="5 4" strokeWidth="1.75">
                <line x1={cx} y1={sphere ? mid : bottom} x2={right} y2={sphere ? mid : bottom} />
                {!sphere && <line x1={geometry.figure === 'cone' && surface ? right : cx} y1={bottom} x2={cx} y2={top} />}
            </g>}
        </g>}
    </>};
}

export function SolidMeasurementDiagram({geometry, state, onReference}: {
    geometry: SolidMeasurementGeometry;
    state: SolidMeasurementWorkspace;
    onReference?: (reference: SolidReference) => void;
}) {
    const drawing = geometry.figure === 'rectangular-prism' || geometry.figure === 'square-pyramid'
        ? polyhedronDrawing(geometry, state) : curvedDrawing(geometry, state);
    const {width, height, lines, markers} = drawing;
    const interactive = !!onReference && !state.constructed;

    return <div className="relative mx-auto w-full max-w-[500px] rounded-lg border border-slate-300 bg-white" data-role="solid-workspace">
        <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto block h-[260px] w-full"
            role={interactive ? 'group' : 'img'} aria-label={state.constructed ? 'Constructed solid' : 'Marked construction references'}>
            {lines}
            {!state.constructed && markers.map(([reference, {x, y}]) => {
                const label = solidReferenceLabels[reference];
                const selected = state.references.includes(reference);
                const size = width * .014;
                const captionX = x > width * .70 ? x - size * 1.6 : x + size * 1.6;
                const captionY = y + size * (reference === 'radius-point' ? 2.7 : reference === 'center' ? -1.3 : .5);
                return <g key={reference}>
                    <circle cx={x} cy={y} r={size * 1.7} fill="transparent" role={interactive ? 'button' : undefined}
                        tabIndex={interactive ? 0 : undefined} aria-label={`Select ${label.toLowerCase()}`}
                        aria-pressed={interactive ? selected : undefined} className={interactive ? 'cursor-pointer' : undefined}
                        onClick={() => onReference?.(reference)} onKeyDown={event => {
                            if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault();
                                onReference?.(reference);
                            }
                        }} />
                    <circle cx={x} cy={y} r={size} fill={selected ? '#1d4ed8' : 'white'} stroke="#1d4ed8" strokeWidth="1.5"
                        pointerEvents="none" />
                    <text x={captionX} y={captionY} textAnchor={captionX < x ? 'end' : 'start'} fill="#172554"
                        fontSize={width * .023} fontWeight="600" stroke="white" strokeWidth="2" paintOrder="stroke"
                        pointerEvents="none">{label}</text>
                </g>;
            })}
        </svg>
    </div>;
}
