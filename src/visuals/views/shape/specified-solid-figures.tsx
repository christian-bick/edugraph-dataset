import type {DimensionedSolidModelProblem} from '../../../types/dimensioned-solid-model.ts';
import type {NetScalar, NetSolidEdge} from '../../../types/problems.ts';
import {polygonPoints} from '../measure/volume-unit-cube-helpers.ts';
import {netNumber, netValue} from './polyhedral-net-format.tsx';

export type ModelPoint = Readonly<{id: string; x: number; y: number; z: number}>;
export type ModelFace = Readonly<{id: string; cycle: readonly string[]}>;
const flatModelScale = 12;
const stickColors = ['#1d4ed8', '#047857', '#9d174d', '#a16207', '#4338ca', '#0e7490'];
const midpoint = (a: number, b: number) => (a + b) / 2;

export const modelPoints = ({solid}: DimensionedSolidModelProblem): ModelPoint[] => solid.vertices.map(({vertexId, point}) => ({
    id: vertexId, x: netNumber(point.x), y: netNumber(point.y), z: netNumber(point.z)
}));

export const modelFaces = ({solid}: DimensionedSolidModelProblem): ModelFace[] => solid.faces.map(face => ({
    id: face.faceId, cycle: face.vertexIds
}));

export const modelName = (data: DimensionedSolidModelProblem) => data.solidKind.replace('-', ' ');
export const modelBaseNames = (data: DimensionedSolidModelProblem) =>
    data.baseFaceIds.map(id => data.solid.faces.find(face => face.faceId === id)!.vertexIds.join('–'));
export const edgeName = ({vertexIds}: NetSolidEdge) => vertexIds.join('–');
const unitLength = (squared: NetScalar) => Math.sqrt(netNumber(squared));
const lengthText = (squared: NetScalar) => {
    const numerator = Math.sqrt(squared.numerator), denominator = Math.sqrt(squared.denominator);
    if (Number.isSafeInteger(numerator) && Number.isSafeInteger(denominator)) {
        return netValue({numerator, denominator});
    }
    return `≈ ${unitLength(squared).toFixed(2)}`;
};

export function specifiedStickGroups(data: DimensionedSolidModelProblem) {
    const groups = new Map<string, {squared: NetScalar; edges: NetSolidEdge[]}>();
    for (const edge of data.solid.edges) {
        const key = netValue(edge.lengthSquared);
        const group = groups.get(key);
        if (group) group.edges.push(edge);
        else groups.set(key, {squared: edge.lengthSquared, edges: [edge]});
    }
    return [...groups.values()].sort((a, b) => netNumber(a.squared) - netNumber(b.squared))
        .map((group, index) => ({...group, color: stickColors[index % stickColors.length]!}));
}

export function SpecifiedBasePlan({data, axes}: {data: DimensionedSolidModelProblem; axes: boolean}) {
    const baseId = data.baseFaceIds[0], base = data.solid.faces.find(face => face.faceId === baseId)!;
    const points = modelPoints(data);
    const basePoints = base.vertexIds.map(id => points.find(point => point.id === id)!);
    const width = Math.max(...basePoints.map(point => point.x));
    const depth = Math.max(...basePoints.map(point => point.y));
    const left = (300 - width * flatModelScale) / 2, top = 29;
    const bottom = top + depth * flatModelScale;
    const plot = ({x, y}: Pick<ModelPoint, 'x' | 'y'>) => ({x: left + x * flatModelScale, y: bottom - y * flatModelScale});
    const projected = basePoints.map(point => ({...plot(point), id: point.id}));
    const center = {
        x: projected.reduce((sum, point) => sum + point.x / projected.length, 0),
        y: projected.reduce((sum, point) => sum + point.y / projected.length, 0)
    };
    const apexId = data.elevation.kind === 'apex' ? data.elevation.vertexId : undefined;
    const apex = points.find(point => point.id === apexId);
    const foot = apex ? plot(apex) : undefined;
    return <figure className="rounded-lg border border-slate-200 bg-slate-50 p-2" data-role="specified-solid-base-plan">
        <figcaption className="font-semibold">Base plan viewed from above</figcaption>
        <svg viewBox={`0 0 300 ${bottom + 56}`} className="mx-auto block w-[300px] max-w-full" role="img" aria-label="Dimensioned horizontal base plan">
            <polygon points={polygonPoints(projected)} fill="#dbeafe" stroke="#1e40af" strokeWidth="2" />
            {data.solid.edges.filter(edge => edge.incidences.some(pair => pair.faceId === baseId)).map(edge => {
                const first = projected.find(point => point.id === edge.vertexIds[0])!;
                const second = projected.find(point => point.id === edge.vertexIds[1])!;
                const x = midpoint(first.x, second.x), y = midpoint(first.y, second.y);
                const dx = second.x - first.x, dy = second.y - first.y;
                const length = Math.hypot(dx, dy);
                const inward = dy * (x - center.x) - dx * (y - center.y) < 0;
                const nx = (inward ? -dy : dy) / length, ny = (inward ? dx : -dx) / length;
                const anchor = nx < -0.75 ? 'end' : nx > 0.75 ? 'start' : 'middle';
                const gap = anchor === 'middle' ? 13 : 7;
                return <text key={edge.edgeId} x={x + gap * nx} y={y + gap * ny + 4} className="fill-slate-800" fontSize="12"
                    textAnchor={anchor} stroke="white" strokeWidth="3" paintOrder="stroke">{lengthText(edge.lengthSquared)} cm</text>;
            })}
            {projected.map(point => <g key={point.id} data-role="base-plan-vertex">
                <circle cx={point.x} cy={point.y} r="3" fill="#1e40af" />
                <text x={point.x + (point.x < center.x ? -8 : 8)} y={point.y + (point.y < center.y ? -8 : 13)} fontSize="13"
                    textAnchor={point.x < center.x ? 'end' : 'start'} fontWeight="700" fill="#172554">{point.id}</text>
            </g>)}
            {foot && apex && !basePoints.some(point => point.x === apex.x && point.y === apex.y) && <g data-role="apex-foot">
                <circle cx={foot.x} cy={foot.y} r="3.5" fill="#9d174d" />
                <circle cx="130" cy={bottom + 34} r="3.5" fill="#9d174d" />
                <text x="137" y={bottom + 38} fontSize="12" fill="#831843">Below {apex.id}</text>
            </g>}
            {axes && <g transform={`translate(${left - 40},${bottom + 25})`} stroke="#475569" strokeWidth="1.5">
                <path d="M0 -21 V0 H23 M19 -4 L23 0 L19 4 M-4 -17 L0 -21 L4 -17" fill="none" />
                <text x={26} y={4} stroke="none" fontSize="11">x</text>
                <text x={-4} y={-25} stroke="none" fontSize="11">y</text>
            </g>}
            <g stroke="#334155" strokeWidth="1.5" transform={`translate(205,${bottom + 34})`}>
                <path d={`M0 -4 V4 M0 0 H${flatModelScale * 2} M${flatModelScale * 2} -4 V4`} />
                <text x={flatModelScale * 2 + 5} y={4} stroke="none" fontSize="12">2 cm</text>
            </g>
        </svg>
    </figure>;
}

export function SpecifiedSticks({data}: {data: DimensionedSolidModelProblem}) {
    const groups = specifiedStickGroups(data);
    let offset = 13;
    return <section className="rounded-lg border border-slate-200 bg-slate-50 p-2" data-role="specified-stick-inventory">
        <h2 className="font-semibold">Cutting guide and joints</h2>
        <svg viewBox={`0 0 300 ${data.solid.edges.length * 9 + groups.length * 8 + 14}`}
            className="mx-auto block w-[300px] max-w-full" role="img" aria-label="All frame sticks at the same scale as the base plan">
            {groups.map(({squared, edges, color}) => {
                const start = offset;
                offset += edges.length * 9 + 8;
                return <g key={netValue(squared)}>
                    <text x="5" y={start + (edges.length - 1) * 4.5 + 4} fontSize="12" fill="#1e293b">{lengthText(squared)} cm</text>
                    {edges.map((edge, index) => <line key={edge.edgeId} data-role="specified-frame-stick"
                        x1="84" x2={84 + flatModelScale * unitLength(squared)} y1={start + index * 9} y2={start + index * 9}
                        stroke={color} strokeWidth="4" strokeLinecap="round" />)}
                </g>;
            })}
        </svg>
        <div className="flex items-center gap-2 text-sm" aria-label={`${data.solid.vertices.length} corner joints`}>
            <span>Joints</span>{data.solid.vertices.map(vertex => <span key={vertex.vertexId} data-role="specified-frame-joint"
                className="h-2.5 w-2.5 rounded-full bg-slate-700" />)}
        </div>
    </section>;
}

const width = 410, height = 254;

function sceneProjection(points: readonly ModelPoint[], turn: number, maxScale = 38) {
    const angle = -Math.PI / 7 + turn * Math.PI / 2;
    const c = Math.cos(angle), s = Math.sin(angle);
    const projected = points.map(({id, x, y, z}) => {
        const depth = s * x + c * y;
        return {id, x: c * x - s * y, y: -0.42 * depth - 0.91 * z, depth: -0.91 * depth + 0.42 * z};
    });
    const xs = projected.map(point => point.x), ys = projected.map(point => point.y);
    const minX = Math.min(0, ...xs), maxX = Math.max(0, ...xs);
    const minY = Math.min(0, ...ys), maxY = Math.max(0, ...ys);
    const scale = Math.min(maxScale, (width - 72) / Math.max(1, maxX - minX), (height - 50) / Math.max(1, maxY - minY));
    const centerX = midpoint(minX, maxX), centerY = midpoint(minY, maxY);
    return new Map(projected.map(point => [point.id, {...point, x: width / 2 + (point.x - centerX) * scale, y: height / 2 + (point.y - centerY) * scale}]));
}

function WorkspaceAxisTriad({turn}: {turn: number}) {
    const axes = [
        {id: 'x', x: 1.35, y: 0, z: 0},
        {id: 'y', x: 0, y: 1.35, z: 0},
        {id: 'z', x: 0, y: 0, z: 1.35}
    ];
    const projected = sceneProjection([{id: 'origin', x: 0, y: 0, z: 0}, ...axes], turn, 23);
    const origin = projected.get('origin')!;
    return <g transform="translate(43,216)" aria-label="Three coordinate axes" data-role="solid-digital-axes">
        {axes.map(({id}) => {
            const point = projected.get(id)!;
            const x = point.x - origin.x, y = point.y - origin.y;
            return <g key={id}>
                <line x1={0} y1={0} x2={x} y2={y} stroke="#64748b" strokeWidth="1.5" />
                <text x={x + (x < 0 ? -9 : 5)} y={y + (y < 0 ? -4 : 9)} fontSize="13" fill="#334155">{id}</text>
            </g>;
        })}
        <circle cx="0" cy="0" r="2.5" fill="#475569" />
    </g>;
}

const polygonSign = (points: readonly {x: number; y: number}[]) => points.reduce((sum, p, index) => {
    const next = points[(index + 1) % points.length]!;
    return sum + p.x * next.y - p.y * next.x;
}, 0);

export function SpecifiedSolidScene({points, faces, targetEdges = [], baseIds = [], wire = false, turn = 0, workspace = false}: {
    points: readonly ModelPoint[];
    faces: readonly ModelFace[];
    targetEdges?: readonly NetSolidEdge[];
    baseIds?: readonly string[];
    wire?: boolean;
    turn?: number;
    workspace?: boolean;
}) {
    const positions = sceneProjection(points, turn);
    const projected = faces.map(face => ({...face, points: face.cycle.map(id => positions.get(id)!)}));
    const visible = new Set(projected.filter(face => polygonSign(face.points) < 0).map(face => face.id));
    const knownEdges = targetEdges.length > 0;
    const edgeKeys = new Set<string>();
    const edges = knownEdges ? targetEdges.map(edge => ({
        id: edge.edgeId, pair: edge.vertexIds, shown: edge.incidences.some(pair => visible.has(pair.faceId))
    })) : faces.flatMap(face => face.cycle.flatMap((id, i) => {
        const pair = [id, face.cycle[(i + 1) % face.cycle.length]!] as const;
        const key = [...pair].sort().join('/');
        if (edgeKeys.has(key)) return [];
        edgeKeys.add(key);
        return [{id: key, pair, shown: true}];
    }));
    const colorFace = (id: string) => baseIds.includes(id) ? '#93c5fd' : '#e2e8f0';
    return <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto block max-h-56 w-full max-w-[410px]"
        role="img" aria-label={workspace ? 'Editable 3D preview' : 'Three-dimensional solid model'}
        data-role={workspace ? 'solid-digital-preview' : 'solid-model-projection'}>
        {workspace && <WorkspaceAxisTriad turn={turn} />}
        {workspace && points.length === 0 && <text x={width / 2} y={height / 2} textAnchor="middle" fill="#475569" fontSize="16">No vertices plotted</text>}
        {!wire && projected.filter(face => workspace || visible.has(face.id))
            .sort((a, b) => a.points.reduce((sum, point) => sum + point.depth / a.points.length, 0)
                - b.points.reduce((sum, point) => sum + point.depth / b.points.length, 0))
            .map(face => <polygon key={face.id} data-role="model-face" points={polygonPoints(face.points)} fill={colorFace(face.id)}
                fillOpacity={workspace ? 0.74 : 1} stroke="#64748b" strokeWidth="1" />)}
        {edges.map(edge => {
            const [a, b] = edge.pair.map(id => positions.get(id)!);
            return <line key={edge.id} data-role={wire ? 'assembled-model-stick' : 'model-edge'}
                x1={a!.x} y1={a!.y} x2={b!.x} y2={b!.y} stroke={edge.shown ? '#334155' : '#94a3b8'}
                strokeWidth={wire ? 3 : 1.8} strokeDasharray={edge.shown ? undefined : '5 4'} strokeLinecap="round" />;
        })}
        {projected.filter(face => baseIds.includes(face.id)).map(face => <polygon key={face.id} data-role="marked-model-base"
            points={polygonPoints(face.points)} fill="none" stroke="#1d4ed8" strokeWidth="2.8"
            strokeDasharray={visible.has(face.id) ? undefined : '5 3'} />)}
        {[...positions.values()].map(point => <g key={point.id} data-role={wire ? 'assembled-model-joint' : 'model-vertex'}>
            <circle cx={point.x} cy={point.y} r="3.4" fill="#1e3a8a" />
            <text x={point.x + (point.x < width / 2 ? -8 : 8)} y={point.y + (point.y < height / 2 ? -7 : 12)}
                textAnchor={point.x < width / 2 ? 'end' : 'start'} fontSize="13" fill="#0f172a" fontWeight="700"
                stroke="white" strokeWidth="3" paintOrder="stroke">{point.id}</text>
        </g>)}
    </svg>;
}
