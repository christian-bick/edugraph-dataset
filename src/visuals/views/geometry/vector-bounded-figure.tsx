import type {FigureVertex} from '../../../types/vector-bounded-figures.ts';

type Point = Readonly<{x: number; y: number}>;
type Box = Readonly<{left: number; right: number; top: number; bottom: number}>;
type Label = Point & Readonly<{anchor: 'start' | 'end'; box: Box}>;

const baseEdges = ['AB', 'BC', 'CD', 'DA'];
const sideEdges = ['EF', 'FG', 'GH', 'HE', 'AE', 'BF', 'CG', 'DH'];
const original = [0.63, 0.81] as const;
const alternatives = [[-0.65, 0.85], [1.1, 0.5], [-1.1, 0.5], [0.35, 1.05],
    [-0.35, 1.05], [0.85, 1.35], [-0.85, 1.35], [0.37, 1.7], [-0.37, 1.7]] as const;

function diagramPoints(vertices: readonly FigureVertex[], [depthX, depthY]: readonly [number, number]) {
    const projected = vertices.map(({name, point: [x, y, z]}) => ({name, x: x + depthX * z, y: -y - depthY * z}));
    const minX = Math.min(...projected.map(point => point.x)), maxX = Math.max(...projected.map(point => point.x));
    const minY = Math.min(...projected.map(point => point.y)), maxY = Math.max(...projected.map(point => point.y));
    const scale = Math.min(404 / (maxX - minX), 152 / (maxY - minY));
    return new Map(projected.map(point => [point.name, {x: 240 + (point.x - (minX + maxX) / 2) * scale,
        y: 112 + (point.y - (minY + maxY) / 2) * scale}]));
}

function diagramClearance(points: ReadonlyMap<string, Point>) {
    const vertices = [...points.values()];
    const corner = Math.min(...vertices.flatMap((first, i) => vertices.slice(i + 1)
        .map(second => Math.hypot(first.x - second.x, first.y - second.y))));
    const a = points.get('A')!;
    const directions = ['B', 'D', 'E'].map(name => {
        const b = points.get(name)!;
        return {x: b.x - a.x, y: b.y - a.y};
    });
    const face = Math.min(...directions.flatMap((u, i) => directions.slice(i + 1).map(v =>
        Math.abs(u.x * v.y - u.y * v.x) / Math.max(Math.hypot(u.x, u.y), Math.hypot(v.x, v.y)))));
    return {corner, face};
}

const labelFor = (point: Point, dx: number, dy: number): Label => {
    const x = point.x + dx, y = point.y + dy;
    const anchor = dx < 0 ? 'end' : 'start';
    const left = dx < 0 ? x - 12 : x;
    return {x, y, anchor, box: {left: left - 1, right: left + 13, top: y - 13, bottom: y + 3}};
};
const defaultLabel = (point: Point) => labelFor(point, point.x < 240 ? -8 : 8, point.y < 112 ? -8 : 16);
const boxesOverlap = (a: Box, b: Box) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

function crossesBox(from: Point, to: Point, box: Box): boolean {
    let entrance = 0, exit = 1;
    for (const [a, b, low, high] of [[from.x, to.x, box.left, box.right], [from.y, to.y, box.top, box.bottom]] as const) {
        if (a === b) {
            if (a < low || a > high) return false;
            continue;
        }
        const t = (low - a) / (b - a), s = (high - a) / (b - a);
        entrance = Math.max(entrance, Math.min(t, s));
        exit = Math.min(exit, Math.max(t, s));
    }
    return entrance <= exit;
}

const labelOffsets = [[-8, -8], [8, -8], [-8, 16], [8, 16], [-13, -16], [13, -16], [-13, 23], [13, 23]] as const;
function placeLabels(points: ReadonlyMap<string, Point>, edges: readonly string[]) {
    const vertices = [...points.values()].map(({x, y}) => ({left: x - 4, right: x + 4, top: y - 4, bottom: y + 4}));
    const lines = edges.map(edge => [points.get(edge[0]!)!, points.get(edge[1]!)!] as const);
    const labels = new Map<string, Label>();
    for (const [name, point] of points) {
        const used = [...labels.values()].map(label => label.box);
        const choices = [defaultLabel(point), ...labelOffsets.map(([dx, dy]) => labelFor(point, dx, dy))];
        const penalty = ({box}: Label) => 4 * [...vertices, ...used].filter(other => boxesOverlap(box, other)).length
            + lines.filter(([from, to]) => crossesBox(from, to, box)).length;
        labels.set(name, choices.reduce((best, candidate) => penalty(candidate) < penalty(best) ? candidate : best));
    }
    return labels;
}

export function VectorBoundedFigure({vertices, dimension, marked = []}: {
    vertices: readonly FigureVertex[]; dimension: 2 | 3; marked?: readonly string[];
}) {
    const initial = diagramPoints(vertices, original);
    const edges = dimension === 3 ? [...baseEdges, ...sideEdges] : baseEdges;
    const clearance = dimension === 3 ? diagramClearance(initial) : null;
    const crowded = clearance !== null && (clearance.corner < 24 || clearance.face < 14);
    // A different oblique direction can separate projected corners and edges without changing the solid.
    const score = (points: ReadonlyMap<string, Point>) => {
        const {corner, face} = diagramClearance(points);
        return Math.min(corner, face);
    };
    const points = crowded ? alternatives.map(projection => diagramPoints(vertices, projection))
        .reduce((best, candidate) => score(candidate) > score(best) ? candidate : best, initial) : initial;
    const labels = crowded ? placeLabels(points, edges) : null;
    return <figure className="space-y-1">
        <svg viewBox="0 0 480 224" className="w-full max-w-[500px]" role="img" aria-label={dimension === 3 ? 'Labelled polyhedron edge diagram' : 'Labelled quadrilateral edge diagram'}>
            {edges.map(edge => {
                const start = points.get(edge[0]!)!, end = points.get(edge[1]!)!;
                const emphasize = marked.includes(edge) || marked.includes(edge[1]! + edge[0]!);
                return <line key={edge} x1={start.x} y1={start.y} x2={end.x} y2={end.y}
                    stroke={emphasize ? '#1d4ed8' : '#94a3b8'} strokeWidth={emphasize ? '3' : '1.6'} />;
            })}
            {[...points].map(([name, point]) => {
                const label = labels?.get(name) ?? defaultLabel(point);
                return <g key={name}><circle cx={point.x} cy={point.y} r="3" fill="#1e3a8a" />
                    <text x={label.x} y={label.y} textAnchor={label.anchor} fill="#172554"
                        paintOrder="stroke" stroke="white" strokeWidth="3" fontSize="15">{name}</text>
                </g>;
            })}
        </svg>
        <figcaption className="text-sm text-slate-600">Use the labelled edges and the given coordinate information.</figcaption>
    </figure>;
}
