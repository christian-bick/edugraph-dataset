import type {ReactNode} from 'react';
import type {GeometryClassificationPoint as Point} from '../../../types/geometry-classification.ts';

export function projectPolygon(points: readonly Point[], degrees = 0): Point[] {
    const radians = degrees * Math.PI / 180;
    const cos = Math.cos(radians), sin = Math.sin(radians);
    const rotated = points.map(([x, y]) => [x * cos - y * sin, -(x * sin + y * cos)] as const);
    const x = rotated.map(point => point[0]), y = rotated.map(point => point[1]);
    const minX = Math.min(...x), maxX = Math.max(...x), minY = Math.min(...y), maxY = Math.max(...y);
    const scale = Math.min(196 / (maxX - minX), 152 / (maxY - minY));
    return rotated.map(([x, y]) => [150 + (x - (maxX + minX) / 2) * scale, 108 + (y - (maxY + minY) / 2) * scale]);
}

export function edgeUnit(from: Point, to: Point): Point {
    const x = to[0] - from[0], y = to[1] - from[1];
    const length = Math.hypot(x, y);
    return [x / length, y / length];
}

export function PolygonOutline({points, description, children}: {points: readonly Point[]; description: string; children: ReactNode}) {
    const centroid: Point = [points.reduce((sum, point) => sum + point[0], 0) / points.length,
        points.reduce((sum, point) => sum + point[1], 0) / points.length];
    return <svg viewBox="0 0 300 216" role="img" aria-label={description} className="mx-auto w-full max-w-[390px]">
        <polygon points={points.map(point => point.join(',')).join(' ')} fill="#eff6ff" stroke="#1e3a8a" strokeWidth="2.5" />
        {children}
        {points.map(([x, y], index) => {
            const [dx, dy] = edgeUnit(centroid, [x, y]);
            return <text key={index} x={x + 14 * dx} y={y + 14 * dy} textAnchor="middle" dominantBaseline="middle"
                fontSize="13" fontWeight="bold" fill="#0f172a">{'ABCD'[index]}</text>;
        })}
    </svg>;
}

export function EdgeMarks({from, to, count, kind}: {from: Point; to: Point; count: number; kind: 'equal' | 'parallel'}) {
    const [dx, dy] = edgeUnit(from, to);
    const sameOrientation = dx > 0 || (dx === 0 && dy > 0);
    const angle = Math.atan2(sameOrientation ? dy : -dy, sameOrientation ? dx : -dx) * 180 / Math.PI;
    const middle = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    return <g transform={`translate(${middle.join(' ')}) rotate(${angle})`} data-role={`${kind}-side-marks`} data-count={count}>
        {Array.from({length: count}, (_, index) => {
            const offset = (index - (count - 1) / 2) * 6;
            return kind === 'equal'
                ? <line key={index} x1={offset} x2={offset} y1="-5" y2="5" stroke="#0f766e" strokeWidth="2.5" />
                : <path key={index} d={`M ${offset - 4} -4 l 5 4 l -5 4`} fill="none" stroke="#b45309" strokeWidth="2.5" />;
        })}
    </g>;
}
