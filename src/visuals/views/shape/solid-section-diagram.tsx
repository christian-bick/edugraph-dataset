import type {SectionCoordinate, SectionCuttingPlane, SolidPlaneSectionProblem} from '../../../types/problems.ts';
import {polygonPoints} from '../measure/volume-unit-cube-helpers.ts';
import {areaBounds} from './polygon-area-diagram.tsx';

type Vector = readonly [number, number, number];
type ScreenPoint = {x: number; y: number};
const toVector = ({x, y, z}: SectionCoordinate): Vector =>
    [x.numerator / x.denominator, y.numerator / y.denominator, z.numerator / z.denominator];
const minus = (a: Vector, b: Vector): Vector => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vector, b: Vector): Vector =>
    [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vector, b: Vector): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: Vector): Vector => {
    const length = Math.hypot(...a);
    return [a[0] / length, a[1] / length, a[2] / length];
};
const center = (points: readonly Vector[]): Vector => [
    points.reduce((sum, p) => sum + p[0], 0) / points.length,
    points.reduce((sum, p) => sum + p[1], 0) / points.length,
    points.reduce((sum, p) => sum + p[2], 0) / points.length
];
const camera: Vector = [-0.55, -1, 0.35];
const project = ([x, y, z]: Vector): ScreenPoint => ({x: x - 0.55 * y, y: z + 0.35 * y});
const boundary = (data: SolidPlaneSectionProblem): readonly Vector[] =>
    data.section.boundary.map(index => toVector(data.section.crossings[index]!.point));

function fit(points: readonly ScreenPoint[], width: number, height: number, margin: number) {
    const {minX, minY, maxX, maxY} = areaBounds(points);
    const scale = Math.min((width - 2 * margin) / (maxX - minX), (height - 2 * margin) / (maxY - minY));
    const centerX = (minX + maxX) / 2, centerY = (minY + maxY) / 2;
    return (p: ScreenPoint): ScreenPoint => ({x: width / 2 + scale * (p.x - centerX), y: height / 2 - scale * (p.y - centerY)});
}

export function SolidSliceDiagram({data, reveal}: {data: SolidPlaneSectionProblem; reveal: boolean}) {
    const {geometry} = data;
    const width = 560, height = 315;
    const vertices = geometry.vertices.map(toVector);
    const projected = vertices.map(project);
    const sheet = data.sheet.map(toVector).map(project);
    const at = fit([...projected, ...sheet], width, height, 28);
    const points = projected.map(at);
    const solidCenter = center(vertices);
    const visible = geometry.faces.filter(face => {
        const corners = face.map(index => vertices[index]!);
        const normal = cross(minus(corners[1]!, corners[0]!), minus(corners[2]!, corners[0]!));
        return dot(normal, minus(center(corners), solidCenter)) * dot(normal, camera) >= 0;
    });
    const section = reveal ? boundary(data).map(project).map(at) : [];
    return <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img"
        aria-label={reveal ? 'The plane and the highlighted boundary of its section' : 'A shaded cutting plane passing through a solid'}
        data-role="solid-cutting-diagram">
        {visible.map((face, index) => <polygon key={index} points={polygonPoints(face.map(vertex => points[vertex]!))}
            fill="#f1f5f9" stroke="none" />)}
        <polygon points={polygonPoints(sheet.map(at))} fill="#fbbf24" fillOpacity="0.28" stroke="#b45309" strokeWidth="1.5" data-role="solid-cutting-sheet" />
        {geometry.edges.map(([a, b], index) => {
            const first = points[a]!, second = points[b]!;
            const front = visible.some(face => face.includes(a) && face.includes(b));
            return <line key={index} x1={first.x} y1={first.y} x2={second.x} y2={second.y}
                stroke={front ? '#334155' : '#64748b'} strokeWidth={front ? 2 : 1.4} strokeDasharray={front ? undefined : '5 4'} />;
        })}
        {reveal && <>
            <polygon points={polygonPoints(section)} fill="#6ee7b7" fillOpacity="0.64" stroke="#047857" strokeWidth="3" data-role="solid-section-boundary" />
            {section.map(({x, y}, index) => <circle cx={x} cy={y} r="3.7" fill="#047857" key={index} data-role="solid-section-crossing" />)}
        </>}
    </svg>;
}

function faceOn(points: readonly Vector[], plane: SectionCuttingPlane): ScreenPoint[] {
    const origin = points[0]!;
    const u = unit(minus(points[1]!, origin));
    const v = unit(cross(toVector(plane.normal), u));
    return points.map(p => {const relative = minus(p, origin); return {x: dot(relative, u), y: dot(relative, v)};});
}

export function IsolatedSectionDiagram({data}: {data: SolidPlaneSectionProblem}) {
    const width = 300, height = 180;
    const points = faceOn(boundary(data), data.plane);
    const at = fit(points, width, height, 22);
    return <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto w-full max-w-[330px]" role="img"
        aria-label={`The ${data.section.shape} viewed face-on`} data-role="solid-section-face-on">
        <polygon points={polygonPoints(points.map(at))} fill="#d1fae5" stroke="#047857" strokeWidth="3" />
    </svg>;
}
