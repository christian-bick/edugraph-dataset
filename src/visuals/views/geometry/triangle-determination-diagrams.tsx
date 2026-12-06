import type {TriangleDeterminationCase, TriangleSsaIntersection} from '../../../types/problems.ts';

type Point = readonly [number, number];
type Corners = readonly [Point, Point, Point];
type SideLabels = readonly [string?, string?, string?];
type AngleLabels = readonly [number?, number?, number?];
const sideIndices = [[0, 1], [0, 2], [1, 2]] as const;
const cornerNames = ['A', 'B', 'C'] as const;
const sideNames = ['AB', 'AC', 'BC'] as const;

function nudge(from: Point, awayFrom: Point, distance: number): Point {
    const dx = from[0] - awayFrom[0], dy = from[1] - awayFrom[1];
    const magnitude = Math.hypot(dx, dy);
    return [from[0] + distance * dx / magnitude, from[1] + distance * dy / magnitude];
}

export function TriangleWitness({corners, sides, angles, scaleLimit}: {
    corners: Corners;
    sides?: SideLabels;
    angles?: AngleLabels;
    scaleLimit?: number;
}) {
    const width = 250, height = 170;
    const xs = corners.map(([x]) => x), ys = corners.map(([, y]) => y);
    const minX = Math.min(...xs), minY = Math.min(...ys);
    const extentX = Math.max(...xs) - minX, extentY = Math.max(...ys) - minY;
    const scale = Math.min((width - 100) / extentX, (height - 75) / extentY, scaleLimit ?? Infinity);
    const polygon = corners.map(([x, y]): Point => [width / 2 + (x - minX - extentX / 2) * scale, height / 2 - (y - minY - extentY / 2) * scale]);
    const centroid: Point = [polygon.reduce((sum, point) => sum + point[0], 0) / 3, polygon.reduce((sum, point) => sum + point[1], 0) / 3];
    return <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[250px]" role="img" aria-label="A triangle satisfying the given measurements"
        data-role="triangle-witness">
        <polygon points={polygon.map(point => point.join(',')).join(' ')} fill="#ecfdf5" stroke="#047857" strokeWidth={2} />
        {polygon.map((point, index) => {
            const [textX, textY] = nudge(point, centroid, 14);
            const [angleX, angleY] = nudge(point, centroid, -23);
            return <g key={cornerNames[index]}>
                <circle cx={point[0]} cy={point[1]} r={3} fill="#047857" />
                <text x={textX} y={textY} dominantBaseline="central" textAnchor="middle" fill="#064e3b" fontSize={15}>{cornerNames[index]}</text>
                {angles?.[index] !== undefined && <text x={angleX} y={angleY} dominantBaseline="central" textAnchor="middle" fill="#064e3b"
                    fontSize={12}>{angles[index]}°</text>}
            </g>;
        })}
        {sideIndices.map(([start, end], index) => {
            const first = polygon[start]!, second = polygon[end]!;
            const [x, y] = nudge([(first[0] + second[0]) / 2, (first[1] + second[1]) / 2], centroid, 16);
            return sides?.[index] === undefined ? null
                : <text key={sideNames[index]} x={x} y={y} dominantBaseline="central" textAnchor="middle" fill="#064e3b" fontSize={13}>{sides[index]}</text>;
        })}
    </svg>;
}

export const rightLegCorners = (ab: number, ac: number): Corners => [[0, 0], [ab, 0], [0, ac]];
export const equilateralCorners = (side: number): Corners => [[0, 0], [side, 0], [side / 2, side * Math.sqrt(3) / 2]];
const radians = (degrees: number): number => degrees * Math.PI / 180;
const pointOnRay = (distance: number, angle: number): Point =>
    [distance * Math.cos(angle), distance * Math.sin(angle)];

export function includedAngleCorners(ab: number, ac: number, angleA: number): Corners {
    return [[0, 0], [ab, 0], pointOnRay(ac, radians(angleA))];
}

/** Place the included side on the horizontal axis and intersect its two angle rays. */
export function adjacentAngleCorners(length: number, leftAngle: number, rightAngle: number): Corners {
    const distance = length * Math.sin(radians(rightAngle)) / Math.sin(radians(180 - leftAngle - rightAngle));
    return [[0, 0], [length, 0], pointOnRay(distance, radians(leftAngle))];
}

export function OpenSideChain({row}: {row: Extract<TriangleDeterminationCase, {kind: 'sss'}>}) {
    const otherSides = row.sides.flatMap((length, index) => index === row.longestSideIndex ? [] : [{length, name: sideNames[index]}]);
    const longest = row.sides[row.longestSideIndex];
    const scale = 266 / longest, start = 22;
    const middle = start + otherSides[0]!.length * scale;
    const end = middle + otherSides[1]!.length * scale;
    return <svg viewBox="0 0 310 94" className="w-full max-w-[310px]" role="img" aria-label="The sum of two shorter sides falls short or lies flat"
        data-role="open-side-chain">
        <line x1={start} y1={28} x2={start + longest * scale} y2={28} stroke="#475569" strokeWidth={3} />
        <text x={155} y={19} textAnchor="middle" fontSize={13}>{sideNames[row.longestSideIndex]} = {longest}</text>
        <line x1={start} y1={63} x2={middle} y2={63} stroke="#0369a1" strokeWidth={3} />
        <line x1={middle} y1={63} x2={end} y2={63} stroke="#9a3412" strokeWidth={3} />
        <text x={(start + middle) / 2} y={82} textAnchor="middle" fill="#0369a1" fontSize={13}>{otherSides[0]!.name} = {otherSides[0]!.length}</text>
        <text x={(middle + end) / 2} y={82} textAnchor="middle" fill="#9a3412" fontSize={13}>{otherSides[1]!.name} = {otherSides[1]!.length}</text>
        <circle cx={middle} cy={63} r={3} fill="#334155" />
        <line x1={start + longest * scale} x2={start + longest * scale} y1={31} y2={70} stroke="#94a3b8" strokeDasharray="4 4" />
    </svg>;
}

export function SsaDiagram({row}: {row: Extract<TriangleDeterminationCase, {kind: 'ssa'}>}) {
    const width = 500, height = 268;
    const foot = Math.sqrt(row.footDistanceSquared);
    const offset = Math.sqrt(Math.max(0, row.intersectionOffsetSquared));
    const pathEnd = foot + row.bc + 4, pathStart = Math.min(-2, foot - row.bc - 2);
    const minimumY = Math.min(-2, row.altitude - row.bc - 1), maximumY = row.altitude + row.bc + 1;
    const scale = Math.min((width - 56) / (pathEnd - pathStart), (height - 44) / (maximumY - minimumY));
    const x = (distance: number) => width / 2 + (distance - (pathStart + pathEnd) / 2) * scale;
    const y = (distance: number) => height / 2 - (distance - (minimumY + maximumY) / 2) * scale;
    const origin = x(0), footX = x(foot), rayY = y(0), cY = y(row.altitude), right = x(pathEnd);
    const location: Record<TriangleSsaIntersection, number> = {near: foot - offset, tangent: foot, far: foot + offset};
    return <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[500px]" role="img"
        aria-label="The circle centered at C and its intersections with the ray from A"
        data-role="ssa-intersections">
        <line x1={x(pathStart)} y1={rayY} x2={origin} y2={rayY} stroke="#94a3b8" strokeDasharray="4 4" />
        <line x1={origin} y1={rayY} x2={right} y2={rayY} stroke="#334155" strokeWidth={2} />
        <path d={`M${right - 9},${rayY - 5} L${right},${rayY} L${right - 9},${rayY + 5}`} fill="none" stroke="#334155" strokeWidth={2} />
        <circle cx={footX} cy={cY} r={row.bc * scale} fill="none" stroke="#0284c7" strokeWidth={1.7} strokeDasharray="5 4" />
        <line x1={origin} y1={rayY} x2={footX} y2={cY} stroke="#047857" strokeWidth={2} />
        <line x1={footX} y1={rayY} x2={footX} y2={cY} stroke="#64748b" strokeDasharray="3 3" />
        <path d={`M${footX},${rayY - 7} h7 v7`} fill="none" stroke="#64748b" />
        <text x={(origin + footX) / 2} y={(rayY + cY) / 2 - 7} fill="#047857" fontSize={12}>AC = {row.ac}</text>
        <text x={footX + 6} y={(rayY + cY) / 2} fill="#334155" fontSize={12}>{row.altitude}</text>
        <circle cx={origin} cy={rayY} r={3} fill="#334155" />
        <text x={origin - 10} y={rayY - 9} fill="#334155" fontSize={14}>A</text>
        <text x={origin + 34} y={rayY - 5} fill="#334155" fontSize={12}>{row.angleA}°</text>
        <circle cx={footX} cy={cY} r={4} fill="#047857" />
        <text x={footX + 6} y={cY - 7} fill="#064e3b" fontSize={14}>C</text>
        <text x={footX} y={cY - row.bc * scale - 7} textAnchor="middle" fill="#0369a1" fontSize={12}>Radius BC = {row.bc}</text>
        {row.intersections.map((intersection, index) => {
            const bx = x(location[intersection]);
            return <g key={intersection} data-admissible-intersection={intersection}>
                <line x1={footX} y1={cY} x2={bx} y2={rayY} stroke="#047857" strokeWidth={2} />
                <circle cx={bx} cy={rayY} r={4} fill="#047857" />
                <text x={bx} y={rayY + 18} textAnchor="middle" fill="#064e3b" fontSize={14}>B{row.solutionCount === 2 ? index + 1 : ''}</text>
            </g>;
        })}
        {row.excludedPoint && <text x={x(row.excludedPoint === 'origin' ? 0 : foot - offset)} y={rayY + 16} textAnchor="middle"
            fill="#b91c1c" fontSize={17} data-excluded-intersection={row.excludedPoint}>×</text>}
    </svg>;
}
