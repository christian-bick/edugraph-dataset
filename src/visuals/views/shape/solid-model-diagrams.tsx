import type {PolyhedralNetProblem} from '../../../types/problems.ts';
import type {SolidModelBounds} from '../../../types/solid-model-parts.ts';
import {assembledPrismFaces, polygonPoints, prismViewport, projectCubeCorner} from '../measure/volume-unit-cube-helpers.ts';
import {netNumber} from './polyhedral-net-format.tsx';

const colors = {left: '#a5b4fc', right: '#818cf8', top: '#e0e7ff'} as const;
const completedColors = {left: '#a7f3d0', right: '#6ee7b7', top: '#d1fae5'} as const;
const stickColors = ['#1d4ed8', '#047857', '#9d174d'] as const;
const seamColors = ['#047857', '#1d4ed8', '#a21caf', '#b45309', '#b91c1c', '#0e7490', '#4338ca'] as const;

export function SolidModelBox({bounds, filled = false, piece = false, completed = false}: {
    bounds: SolidModelBounds;
    filled?: boolean;
    piece?: boolean;
    completed?: boolean;
}) {
    const {columns: c, rows: r, layers: l} = bounds;
    const point = (column: number, row: number, layer: number) => projectCubeCorner(bounds, column, row, layer);
    const faces = filled ? assembledPrismFaces(bounds) : [
        {surface: 'left', points: [point(0, r, 0), point(c, r, 0), point(c, r, l), point(0, r, l)]},
        {surface: 'right', points: [point(c, 0, 0), point(c, r, 0), point(c, r, l), point(c, 0, l)]},
        {surface: 'top', points: [point(0, 0, l), point(c, 0, l), point(c, r, l), point(0, r, l)]}
    ] as const;
    const {width, height} = prismViewport(bounds);
    const palette = completed ? completedColors : colors;
    return (
        <svg viewBox={`0 0 ${width} ${height}`} className={piece ? 'h-12 w-14' : 'mx-auto h-40 max-w-full'} role="img"
            aria-label={piece ? 'One physical unit cube' : filled ? 'Completed cube with a unit-cube grid on its surface' : 'Solid to be constructed'}
            data-role={piece ? 'unit-cube-part' : filled ? 'completed-filled-solid' : 'solid-model-target'}>
            {faces.map((face, index) => (
                <polygon key={index} points={polygonPoints(face.points)} fill={palette[face.surface]} stroke="#334155" strokeWidth="1.5" />
            ))}
        </svg>
    );
}

function frameDrawing(data: PolyhedralNetProblem, bounds: SolidModelBounds) {
    const vertices = new Map(data.solid.vertices.map(({vertexId, point}) => {
        const x = netNumber(point.x), y = netNumber(point.y), z = netNumber(point.z);
        return [vertexId, {x, y, z, screen: projectCubeCorner(bounds, x, y, z)}] as const;
    }));
    const edges = data.solid.edges.map(({edgeId, vertexIds: [first, second]}) => {
        const a = vertices.get(first)!, b = vertices.get(second)!;
        const axis = a.x !== b.x ? 0 : a.y !== b.y ? 1 : 2;
        const visible = (a.x === bounds.columns && b.x === bounds.columns)
            || (a.y === bounds.rows && b.y === bounds.rows)
            || (a.z === bounds.layers && b.z === bounds.layers);
        return {edgeId, a: a.screen, b: b.screen, axis, visible};
    });
    return {vertices, edges};
}

export function SolidModelSticks({data, bounds}: {data: PolyhedralNetProblem; bounds: SolidModelBounds}) {
    const {edges} = frameDrawing(data, bounds);
    const lengths = [bounds.columns, bounds.rows, bounds.layers];
    return <div data-role="solid-frame-parts" className="rounded-xl bg-slate-50 p-4">
        <h2 className="font-bold">Sticks and corner connectors</h2>
        <div className="grid grid-cols-3 gap-3">
            {lengths.map((length, axis) => (
                <div key={axis} className="text-center">
                    <svg viewBox="0 0 116 62" className="mx-auto block w-full" aria-label={`Four ${length} centimeter sticks`}>
                        {edges.filter(edge => edge.axis === axis).map(({edgeId}, index) =>
                            <line key={edgeId} x1={9} y1={10 + 13 * index} x2={9 + length / bounds.layers * 94} y2={10 + 13 * index}
                                stroke={stickColors[axis]} strokeWidth="5" strokeLinecap="round" data-role="frame-stick" />)}
                    </svg>
                    <span className="text-sm">{length} cm</span>
                </div>
            ))}
        </div>
        <div className="mt-2 flex justify-center gap-2" aria-label="Eight corner connectors">
            {data.solid.vertices.map(({vertexId}) => (
                <span key={vertexId} data-role="frame-connector" className="h-2.5 w-2.5 rounded-full bg-slate-700" />
            ))}
        </div>
    </div>;
}

export function CompletedSolidFrame({data, bounds}: {data: PolyhedralNetProblem; bounds: SolidModelBounds}) {
    const {vertices, edges} = frameDrawing(data, bounds);
    const {width, height} = prismViewport(bounds);
    return <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Complete stick frame with all eight corner joints"
        className="mx-auto h-40 max-w-full" data-role="completed-solid-frame">
        {[...edges.filter(edge => !edge.visible), ...edges.filter(edge => edge.visible)].map(({edgeId, a, b, axis, visible}) => (
            <line key={edgeId} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={stickColors[axis]}
                strokeWidth={width * 0.008} strokeDasharray={visible ? undefined : `${width * 0.012} ${width * 0.009}`}
                strokeOpacity={visible ? 1 : 0.68} data-role="assembled-stick" />
        ))}
        {[...vertices].map(([id, {screen: {x, y}}]) => <circle key={id} cx={x} cy={y} r={width * 0.008}
            fill="#0f172a" data-role="assembled-joint" />)}
    </svg>;
}

export function ShellParts({data, solved}: {data: PolyhedralNetProblem; solved: boolean}) {
    const width = 400, height = 220;
    const all = data.net.faces.flatMap(face => face.vertices.map(({point}) => [netNumber(point.x), netNumber(point.y)] as const));
    const minX = Math.min(...all.map(([x]) => x)), minY = Math.min(...all.map(([, y]) => y));
    const extentX = Math.max(...all.map(([x]) => x)) - minX, extentY = Math.max(...all.map(([, y]) => y)) - minY;
    const scale = Math.min((width - 28) / extentX, (height - 28) / extentY);
    const position = ([x, y]: readonly [number, number]) => ({
        x: (width - extentX * scale) / 2 + (x - minX) * scale,
        y: (height + extentY * scale) / 2 - (y - minY) * scale
    });
    const faces = new Map(data.net.faces.map(face => [face.faceId, face.vertices.map(({solidVertexId, point}) =>
        ({solidVertexId, ...position([netNumber(point.x), netNumber(point.y)])}))]));
    const edgeCopies = data.net.cutSeams.flatMap(seam => seam.incidences.map(incidence => ({seam, incidence})))
        .sort((a, b) => a.incidence.faceId.localeCompare(b.incidence.faceId) || a.incidence.edgeIndex - b.incidence.edgeIndex);
    const seamIndexes = new Map(data.net.cutSeams.map((seam, index) => [seam.solidEdgeId, index]));
    const edges = new Map(data.solid.edges.map(edge => [edge.edgeId, edge]));
    const boundary = (edgeId: string, faceId: string) => {
        const [start, end] = edges.get(edgeId)!.vertexIds;
        const points = faces.get(faceId)!;
        return [points.find(point => point.solidVertexId === start)!, points.find(point => point.solidVertexId === end)!] as const;
    };
    const mark = (faceId: string, edgeIndex: number) => 'ABCDEFGHJKLMNP'[edgeCopies
        .findIndex(({incidence}) => incidence.faceId === faceId && incidence.edgeIndex === edgeIndex)];
    return (
        <div className="rounded-xl bg-slate-50 p-3" data-role="solid-shell-parts">
            <h2 className="font-bold">Foldable faces</h2>
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[410px]" role="img" aria-label="Six box faces joined as a net">
                {[...faces].map(([id, points]) => <polygon key={id} points={polygonPoints(points)}
                    stroke="#475569" strokeWidth="1.5" fill="#e0e7ff" data-role="shell-face" />)}
                {data.net.hinges.map(({solidEdgeId, incidences}) => {
                    const [a, b] = boundary(solidEdgeId, incidences[0].faceId);
                    return <line key={solidEdgeId} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                        stroke="#4f46e5" strokeWidth="3" strokeDasharray="4 4" data-role="shell-fold" />;
                })}
                {edgeCopies.map(({seam, incidence}, index) => {
                    const [a, b] = boundary(seam.solidEdgeId, incidence.faceId);
                    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
                    const points = faces.get(incidence.faceId)!;
                    const centerX = points.reduce((sum, point) => sum + point.x, 0) / points.length;
                    const centerY = points.reduce((sum, point) => sum + point.y, 0) / points.length;
                    const seamIndex = seamIndexes.get(seam.solidEdgeId)!;
                    return <g key={index}>
                        {solved && <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={seamColors[seamIndex]}
                            strokeWidth="3" data-role="paired-cut-edge" data-pair={seamIndex} />}
                        <text x={x + 0.28 * (centerX - x)} y={y + 0.28 * (centerY - y)}
                            textAnchor="middle" dominantBaseline="middle" fontSize="12" fontWeight="700" fill="#1e293b"
                            data-role="shell-edge-mark">{mark(incidence.faceId, incidence.edgeIndex)}</text>
                    </g>;
                })}
            </svg>
            {solved && (
                <div className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-emerald-950">
                    <h3 className="font-semibold">Boundary edges that meet</h3>
                    <ul className="mt-1 flex flex-wrap gap-2">
                        {data.net.cutSeams.map(({solidEdgeId, incidences}, index) => (
                            <li key={solidEdgeId} className="rounded border-l-4 bg-white px-2 py-1 font-mono"
                                style={{borderColor: seamColors[index]}} data-role="folded-edge-pair">
                                {incidences.map(({faceId, edgeIndex}) => mark(faceId, edgeIndex)).join(' ↔ ')}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
