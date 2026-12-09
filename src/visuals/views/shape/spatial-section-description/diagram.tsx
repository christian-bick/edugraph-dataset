import type {ReactNode} from 'react';
import type {
    SectionVector3 as Point,
    SpatialSectionPlane,
    SpatialSectionSolid
} from '../../../../types/spatial-section-problems.ts';
import type {SpatialSectionProblem} from '../../../../types/problems.ts';
import {polygonPoints} from '../../measure/volume-unit-cube-helpers.ts';
import {areaBounds} from '../polygon-area-diagram.tsx';

type XY = {x: number; y: number};
// Orthonormal image axes keep the outline of a sphere circular. SVG y increases downward.
const project = ([x, y, z]: Point): XY => ({x: 0.8 * x - 0.6 * y, y: 0.36 * x + 0.48 * y - 0.8 * z});
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const inPlane = (p: Point, plane: SpatialSectionPlane): XY => {
    const displacement: Point = [p[0] - plane.origin[0], p[1] - plane.origin[1], p[2] - plane.origin[2]];
    return {x: dot(displacement, plane.u), y: dot(displacement, plane.v)};
};
const world = (plane: SpatialSectionPlane, {x, y}: XY): Point => [
    plane.origin[0] + x * plane.u[0] + y * plane.v[0],
    plane.origin[1] + x * plane.u[1] + y * plane.v[1],
    plane.origin[2] + x * plane.u[2] + y * plane.v[2]
];
function faceBoundary(data: SpatialSectionProblem): XY[] {
    const s = data.section;
    if ('vertices' in s) return s.vertices.map(p => inPlane(p, data.plane));
    return Array.from({length: 96}, (_, i) => ({
        x: s.semiU * Math.cos((i * Math.PI) / 48),
        y: s.semiV * Math.sin((i * Math.PI) / 48)
    }));
}
function outline(solid: SpatialSectionSolid): {bounds: XY[]; figure: ReactNode} {
    if ('base' in solid) {
        const base = solid.base.map(project);
        const top =
            solid.kind === 'triangular-prism'
                ? solid.base.map(([x, y]) => project([x, y, solid.height]))
                : [project([0, 0, solid.height])];
        return {
            bounds: [...base, ...top],
            figure: (
                <>
                    <polygon points={polygonPoints(base)} vectorEffect="non-scaling-stroke" />
                    {top.length > 1 && <polygon points={polygonPoints(top)} vectorEffect="non-scaling-stroke" />}
                    {base.map((p, i) => {
                        const end = top[i % top.length]!;
                        return <line key={i} x1={p.x} y1={p.y} x2={end.x} y2={end.y} vectorEffect="non-scaling-stroke" />;
                    })}
                </>
            )
        };
    }
    const r = solid.radius;
    if (solid.kind === 'sphere')
        return {
            bounds: [
                {x: -r, y: -r},
                {x: r, y: r}
            ],
            figure: (
                <>
                    <circle cx="0" cy="0" r={r} vectorEffect="non-scaling-stroke" />
                    <ellipse
                        cx="0"
                        cy="0"
                        rx={r}
                        ry={0.6 * r}
                        vectorEffect="non-scaling-stroke"
                        strokeDasharray="4 4"
                        strokeWidth="1"
                    />
                </>
            )
        };
    const apexY = -0.8 * solid.height,
        capRy = 0.6 * r;
    // Endpoints of the two tangents drawn from the projected apex to the base ellipse.
    const ty = solid.kind === 'cone' ? capRy ** 2 / apexY : 0,
        tx = r * Math.sqrt(1 - (ty / capRy) ** 2);
    return {
        bounds: [
            {x: -r, y: apexY - (solid.kind === 'cylinder' ? capRy : 0)},
            {x: r, y: capRy}
        ],
        figure: (
            <>
                <ellipse cx="0" cy="0" rx={r} ry={capRy} vectorEffect="non-scaling-stroke" />
                {solid.kind === 'cylinder' && (
                    <ellipse cx="0" cy={apexY} rx={r} ry={capRy} vectorEffect="non-scaling-stroke" />
                )}
                {[-1, 1].map(sign => (
                    <line
                        key={sign}
                        x1={sign * tx}
                        y1={ty}
                        x2={solid.kind === 'cone' ? 0 : sign * r}
                        y2={apexY}
                        vectorEffect="non-scaling-stroke"
                    />
                ))}
            </>
        )
    };
}
function box(points: readonly XY[], padding: number) {
    const {minX, maxX, minY, maxY} = areaBounds(points),
        span = Math.max(maxX - minX, maxY - minY),
        p = padding * span;
    return [minX - p, minY - p, maxX - minX + 2 * p, maxY - minY + 2 * p].join(' ');
}
export function SpatialSliceDiagram({data, reveal}: {data: SpatialSectionProblem; reveal: boolean}) {
    const boundary = faceBoundary(data),
        bounds = areaBounds(boundary);
    const dx = (bounds.maxX - bounds.minX) * 0.18,
        dy = (bounds.maxY - bounds.minY) * 0.18;
    const sheet = [
        {x: bounds.minX - dx, y: bounds.minY - dy},
        {x: bounds.maxX + dx, y: bounds.minY - dy},
        {x: bounds.maxX + dx, y: bounds.maxY + dy},
        {x: bounds.minX - dx, y: bounds.maxY + dy}
    ].map(p => project(world(data.plane, p)));
    const solid = outline(data.solid);
    return (
        <svg
            className="mx-auto h-52 w-full"
            role="img"
            aria-label="Solid with shaded cutting plane"
            viewBox={box([...solid.bounds, ...sheet], 0.07)}
        >
            <polygon
                points={polygonPoints(sheet)}
                fill="#fbbf24"
                fillOpacity=".36"
                stroke="#b45309"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
            />
            <g fill="none" stroke="#334155" strokeWidth="2">
                {solid.figure}
            </g>
            {reveal && (
                <polygon
                    data-role="section-trace"
                    points={polygonPoints(boundary.map(p => project(world(data.plane, p))))}
                    fill="#6ee7b7"
                    fillOpacity=".65"
                    stroke="#047857"
                    strokeWidth="3"
                    vectorEffect="non-scaling-stroke"
                />
            )}
        </svg>
    );
}
export function FaceOnSection({data}: {data: SpatialSectionProblem}) {
    const boundary = faceBoundary(data).map(p => ({x: p.x, y: -p.y})),
        s = data.section;
    return (
        <svg
            className="mx-auto h-28 w-full"
            role="img"
            aria-label="Section viewed perpendicular to its plane"
            viewBox={box(boundary, 0.12)}
        >
            <g fill="#d1fae5" stroke="#047857" strokeWidth="2.5">
                {'vertices' in s ? (
                    <polygon points={polygonPoints(boundary)} vectorEffect="non-scaling-stroke" />
                ) : (
                    <ellipse cx="0" cy="0" rx={s.semiU} ry={s.semiV} vectorEffect="non-scaling-stroke" />
                )}
            </g>
        </svg>
    );
}
