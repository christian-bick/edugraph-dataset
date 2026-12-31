import type {PlaneMeasurementGeometry, PlaneMeasurementPoint, PlaneMeasurementPointId} from '../../../types/plane-measurement-scene.ts';
import {constructionPoints, type PlaneMeasurementWorkspace} from './plane-measurement-workspace.ts';

type Point = Pick<PlaneMeasurementPoint, 'x' | 'y'>;
const width = 496;
const height = 254;
const margin = 31;

function viewport(geometry: PlaneMeasurementGeometry) {
    const points = constructionPoints(geometry);
    const {x: x0, y: y0} = points[0]!;
    const x = points.map(point => point.x);
    const y = points.map(point => point.y);
    const radius = geometry.figure === 'circle' ? geometry.radius : 0;
    const left = Math.min(...x, x0 - radius);
    const right = Math.max(...x, x0 + radius);
    const bottom = Math.min(...y, y0 - radius);
    const top = Math.max(...y, y0 + radius);
    const step = Math.min((width - 2 * margin) / (right - left), (height - 2 * margin) / (top - bottom));
    const xOffset = (width - step * (left + right)) / 2;
    const yOffset = (height + step * (top + bottom)) / 2;
    const project = ({x, y}: Point): Point => ({x: xOffset + x * step, y: yOffset - y * step});
    return {project, step, xOffset, yOffset};
}

function Dimension({from, to, label, offset = 0}: {from: Point; to: Point; label: string; offset?: number}) {
    return <g>
        <line x1={from.x} x2={to.x} y1={from.y} y2={to.y} stroke="#166534" strokeDasharray="5 4" strokeWidth="1.7" />
        <text x={(from.x + to.x) / 2 + offset} y={(from.y + to.y) / 2 - 7} textAnchor="middle"
            stroke="white" strokeWidth="3" paintOrder="stroke" fill="#14532d" fontSize="12" fontWeight="600">{label}</text>
    </g>;
}

function DimensionGuides({geometry, state, project}: {
    geometry: PlaneMeasurementGeometry;
    state: PlaneMeasurementWorkspace;
    project: (point: Point) => Point;
}) {
    if (geometry.figure === 'circle') {
        return <Dimension from={project(geometry.center)} to={project(geometry.pointOnCircle)} label={`${geometry.radius} cm`} />;
    }
    if (geometry.figure === 'rectangle') {
        const [a, b, c] = geometry.vertices.map(project);
        return <><Dimension from={a!} to={b!} label={`${geometry.width} cm`} />
            <Dimension from={b!} to={c!} label={`${geometry.height} cm`} offset={18} /></>;
    }
    const [a, b, c] = geometry.vertices;
    if (state.selectedObject === 'region') {
        const foot = project({x: c.x, y: a.y});
        const baseStart = project(a);
        const baseEnd = project(b);
        const extensionStart = foot.x < baseStart.x ? baseStart : baseEnd;
        return <>
            {(foot.x < baseStart.x || foot.x > baseEnd.x) && <line x1={extensionStart.x} y1={foot.y} x2={foot.x} y2={foot.y}
                stroke="#166534" strokeDasharray="5 4" strokeWidth="1.7" />}
            <Dimension from={baseStart} to={baseEnd} label={`${geometry.sides[0]} cm`} />
            <Dimension from={project(c)} to={foot} label={`${geometry.altitude} cm`} offset={24} />
        </>;
    }
    return <>{[[a, b], [b, c], [c, a]].map(([from, to], index) =>
        <Dimension key={index} from={project(from!)} to={project(to!)} label={`${geometry.sides[index]} cm`} />)}</>;
}

export function PlaneMeasurementDiagram({geometry, state, onPoint}: {
    geometry: PlaneMeasurementGeometry;
    state: PlaneMeasurementWorkspace;
    onPoint?: (id: PlaneMeasurementPointId) => void;
}) {
    const {project, step, xOffset, yOffset} = viewport(geometry);
    const points = constructionPoints(geometry);
    const fill = state.selectedObject === 'region' ? '#bfdbfe' : '#f8fafc';
    const stroke = state.selectedObject === 'boundary' ? '#a64b0b' : '#334155';
    const strokeWidth = state.selectedObject === 'boundary' ? 3.5 : 2;
    const selection = state.points.map(id => project(points.find(point => point.id === id)!));

    return <div className="relative aspect-[496/254] w-full rounded-lg border border-slate-300 bg-white" data-role="plane-workspace">
        <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 w-full" role="img"
            aria-label={state.constructed ? `Constructed ${geometry.figure}` : 'Grid of labelled construction points'}>
            <defs><pattern id="plane-workspace-grid" width={step} height={step} x={xOffset % step} y={yOffset % step} patternUnits="userSpaceOnUse">
                <path d={`M ${step} 0 H 0 V ${step}`} fill="none" stroke="#dbeafe" strokeWidth="1" />
            </pattern></defs>
            <rect width={width} height={height} fill="url(#plane-workspace-grid)" />
            {!state.constructed && selection.length > 1 && <polyline points={selection.map(({x, y}) => `${x},${y}`).join(' ')}
                stroke="#1d4ed8" strokeWidth="2" strokeDasharray="5 4" fill="none" />}
            {state.constructed && (geometry.figure === 'circle'
                ? <circle cx={project(geometry.center).x} cy={project(geometry.center).y} r={geometry.radius * step}
                    fill={fill} stroke={stroke} strokeWidth={strokeWidth} data-role="constructed-figure" />
                : <polygon points={geometry.vertices.map(project).map(({x, y}) => `${x},${y}`).join(' ')}
                    fill={fill} stroke={stroke} strokeWidth={strokeWidth} data-role="constructed-figure" />)}
            {state.dimensions && <DimensionGuides geometry={geometry} state={state} project={project} />}
        </svg>
        {points.map(point => {
            const {x, y} = project(point);
            const selected = state.points.includes(point.id);
            const position = {left: `${x / width * 100}%`, top: `${y / height * 100}%`};
            const className = 'absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-xs font-bold';
            return onPoint && !state.constructed
                ? <button key={point.id} type="button" aria-label={`Select point ${point.id}`} aria-pressed={selected}
                    onClick={() => onPoint(point.id)} style={position}
                    className={`${className} ${selected ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-600 bg-white text-slate-900'}`}>
                    {point.id}
                </button>
                : <span key={point.id} style={position} className={`${className} border-slate-600 bg-white text-slate-900`}>{point.id}</span>;
        })}
    </div>;
}
