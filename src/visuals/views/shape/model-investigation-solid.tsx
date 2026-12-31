import type {UnitCubeCell} from '../../../types/problems.ts';
import type {ShapeModelDissectionProblem} from '../../../types/shape-model-dissection.ts';
import {assembledPrismFaces, polygonPoints, prismViewport, projectCubeCorner, type Point} from '../measure/volume-unit-cube-helpers.ts';
import {netNumber} from './polyhedral-net-format.tsx';

type Cubes = Extract<ShapeModelDissectionProblem, {model: 'cubes'}>;
type Boundary = Extract<ShapeModelDissectionProblem, {model: 'boundary'}>;

const warm = {left: '#d49b52', right: '#b67b39', top: '#f1ca88'} as const;
const screen = {left: '#7dd3fc', right: '#38bdf8', top: '#dbeafe'} as const;
const match = '#b45309';
const oneCube = {columns: 1, rows: 1, layers: 1};
const pieceViewport = prismViewport(oneCube);
const pieceFaces = assembledPrismFaces(oneCube);
const pieceSurface = {column: 'right', row: 'left', layer: 'top'} as const;

function sameCell(first: UnitCubeCell, second: UnitCubeCell): boolean {
    return first.column === second.column && first.row === second.row && first.layer === second.layer;
}

function cubeKey(cell: UnitCubeCell): string {
    return [cell.layer, cell.row, cell.column].join('/');
}

function visibleCubeJoin(data: Cubes): readonly [Point, Point] {
    const {side, contact: {axis, cells: [first, second]}} = data;
    const bounds = {columns: side, rows: side, layers: side};
    const p = (column: number, row: number, layer: number) => projectCubeCorner(bounds, column, row, layer);
    switch (axis) {
        case 'column': return [p(second.column, side, first.layer), p(second.column, side, first.layer + 1)];
        case 'row': return [p(side, second.row, first.layer), p(side, second.row, first.layer + 1)];
        case 'layer': return [p(first.column, side, second.layer), p(first.column + 1, side, second.layer)];
    }
}

export function AssembledInvestigationCubes({data, digital}: {data: Cubes; digital: boolean}) {
    const {side} = data;
    const bounds = {columns: side, rows: side, layers: side};
    const {width, height} = prismViewport(bounds);
    const colors = digital ? screen : warm;
    const [start, end] = visibleCubeJoin(data);
    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto h-[182px] w-full" role="img"
            aria-label="Assembled unit cubes with one marked join" data-role="assembled-cubes">
            {!digital && (
                <ellipse cx={width / 2} cy={height - 13} rx={width * .34} ry="8" fill="#78350f" opacity=".14" />
            )}
            {assembledPrismFaces(bounds).map(({points, surface}, index) => (
                <polygon key={index} points={polygonPoints(points)} fill={colors[surface]} stroke="#475569" strokeWidth="1.5" />
            ))}
            <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#fff7ed" strokeWidth="7" strokeLinecap="round" />
            <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke={match} strokeWidth="4"
                strokeLinecap="round" data-role="assembled-contact" />
        </svg>
    );
}

function LooseCube({digital, axis, marked = false, turned = false}: {
    digital: boolean;
    axis: Cubes['contact']['axis'];
    marked?: boolean;
    turned?: boolean;
}) {
    const colors = digital ? screen : warm;
    return (
        <svg viewBox={`0 0 ${pieceViewport.width} ${pieceViewport.height}`} className="w-full" role="img"
            aria-label={marked ? 'Unit cube with the shared face marked' : 'Separated unit cube'}>
            {pieceFaces.map(({points, surface}) => {
                const face = marked && surface === pieceSurface[axis];
                return <polygon key={surface} points={polygonPoints(points)} fill={face ? '#fbbf24' : colors[surface]}
                    stroke={face ? match : '#475569'} strokeWidth={face ? 4 : 1.6} data-role={face ? 'matching-cube-face' : undefined}
                    data-contact-side={face ? (turned ? 'negative' : 'positive') : undefined} />;
            })}
        </svg>
    );
}

export function SeparatedInvestigationCubes({data, digital, solved}: {data: Cubes; digital: boolean; solved: boolean}) {
    const {side, occupiedCells, contact} = data;
    return (
        <section className="rounded-lg border border-slate-200 bg-white p-2" data-role="separated-parts">
            <h2 className="text-center font-semibold">Separated cubes by layer</h2>
            <div className="mt-1 flex flex-wrap justify-center gap-2">
                {Array.from({length: side}, (_, layer) => (
                    <figure key={layer} data-role="separated-cube-layer" className="rounded border border-slate-200 p-1">
                        <figcaption className="text-center text-sm font-semibold">Layer {layer + 1}</figcaption>
                        <div className="grid gap-[2px]" style={{gridTemplateColumns: `repeat(${side}, 26px)`}}>
                            {occupiedCells.filter(cell => cell.layer === layer).map(cell => (
                                <div key={cubeKey(cell)} data-role="separated-cube"
                                    className={solved && contact.cells.some(other => sameCell(cell, other))
                                        ? 'rounded border border-amber-500 bg-amber-100' : 'rounded border border-transparent'}>
                                    <LooseCube digital={digital} axis={contact.axis} />
                                </div>
                            ))}
                        </div>
                    </figure>
                ))}
            </div>
            {solved && (
                <div className="mx-auto mt-2 flex w-fit gap-3 rounded-lg bg-amber-50 px-3 py-1 text-center">
                    <figure className="w-24">
                        <LooseCube digital={digital} axis={contact.axis} marked />
                        <figcaption className="text-xs font-semibold">First cube</figcaption>
                    </figure>
                    <figure className="w-24">
                        <LooseCube digital={digital} axis={contact.axis} marked turned />
                        <figcaption className="text-xs font-semibold">Second cube, turned</figcaption>
                    </figure>
                </div>
            )}
        </section>
    );
}

function boxVertexPositions(data: Boundary) {
    return new Map(data.polyhedron.solid.vertices.map(({vertexId, point}) => {
        const x = netNumber(point.x), y = netNumber(point.y), z = netNumber(point.z);
        return [vertexId, {x, y, z, position: projectCubeCorner(data.bounds, x, y, z)}] as const;
    }));
}

export function AssembledInvestigationBox({data, stickFrame}: {data: Boundary; stickFrame: boolean}) {
    const {polyhedron, bounds} = data;
    const {width, height} = prismViewport(bounds);
    const vertices = boxVertexPositions(data);
    const selectedEdge = polyhedron.solid.edges.find(edge => edge.edgeId === data.faceContact.solidEdgeId)!;
    const [start, end] = selectedEdge.vertexIds.map(id => vertices.get(id)!.position);
    const join = vertices.get(data.stickJoint.vertexId)!.position;
    const edges = polyhedron.solid.edges.map(({edgeId, vertexIds: [first, second]}) => {
        const a = vertices.get(first)!;
        const b = vertices.get(second)!;
        const visible = (a.x === bounds.columns && b.x === bounds.columns)
            || (a.y === bounds.rows && b.y === bounds.rows) || (a.z === bounds.layers && b.z === bounds.layers);
        return {edgeId, a: a.position, b: b.position, visible};
    });
    const faceColors = {back: '#c4b5fd', right: '#a78bfa', top: '#ede9fe'} as const;
    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto h-[182px] w-full" role="img"
            aria-label={stickFrame ? 'Assembled sticks with one marked corner joint' : 'Closed box with one marked face join'}
            data-role={stickFrame ? 'assembled-sticks' : 'assembled-box'}>
            {stickFrame ? (
                <>
                    {[...edges.filter(edge => !edge.visible), ...edges.filter(edge => edge.visible)].map(({edgeId, a, b, visible}) => (
                        <line key={edgeId} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                            stroke={visible ? '#926646' : '#cbb49f'} strokeWidth={width * .013} strokeLinecap="round"
                            strokeDasharray={visible ? undefined : `${width * .02} ${width * .014}`} />
                    ))}
                    {[...vertices].map(([id, {position}]) => (
                        <circle key={id} cx={position.x} cy={position.y} r={width * .01} fill="#65422e" />
                    ))}
                    <circle cx={join.x} cy={join.y} r={width * .016} fill="#fbbf24" stroke={match} strokeWidth="2"
                        data-role="assembled-contact" />
                </>
            ) : (
                <>
                    {polyhedron.solid.faces.filter(face => Object.hasOwn(faceColors, face.faceId)).map(face => {
                        const points = face.vertexIds.map(id => vertices.get(id)!.position);
                        const centerX = points.reduce((sum, point) => sum + point.x, 0) / points.length;
                        const centerY = points.reduce((sum, point) => sum + point.y, 0) / points.length;
                        return (
                            <g key={face.faceId}>
                                <polygon points={polygonPoints(points)} stroke="#475569" strokeWidth="1.5"
                                    fill={faceColors[face.faceId as keyof typeof faceColors]} />
                                <text x={centerX} y={centerY} textAnchor="middle" dominantBaseline="central"
                                    fill="#312e81" fontWeight="600" fontSize={width * .038}>{face.faceId}</text>
                            </g>
                        );
                    })}
                    <line x1={start!.x} y1={start!.y} x2={end!.x} y2={end!.y} stroke={match} strokeWidth="4"
                        strokeLinecap="round" data-role="assembled-contact" />
                </>
            )}
        </svg>
    );
}

export function SeparatedInvestigationSticks({data}: {data: Boundary}) {
    const vertices = boxVertexPositions(data);
    const scale = 66 / Math.max(data.bounds.columns, data.bounds.rows, data.bounds.layers);
    return (
        <section className="rounded-lg border border-slate-200 bg-white p-2" data-role="separated-parts">
            <h2 className="text-center font-semibold">Separated sticks</h2>
            <div className="mt-1 grid grid-cols-3 gap-1">
                {data.polyhedron.solid.edges.map(({edgeId, vertexIds: [first, second]}) => {
                    const a = vertices.get(first)!;
                    const b = vertices.get(second)!;
                    const length = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) * scale;
                    const marked = data.stickJoint.edgeIds.includes(edgeId);
                    const start = (78 - length) / 2;
                    return (
                        <svg key={edgeId} viewBox="0 0 78 20" className="w-full rounded border border-slate-200"
                            aria-label={marked ? 'Separated stick with its joined end marked' : 'Separated stick'}>
                            <line x1={start} y1="10" x2={start + length} y2="10" stroke="#926646" strokeWidth="5"
                                strokeLinecap="round" data-role="separated-stick" />
                            {marked && <circle cx={first === data.stickJoint.vertexId ? start : start + length} cy="10" r="3.8"
                                fill="#fbbf24" stroke={match} strokeWidth="1" data-role="matching-stick-end" />}
                        </svg>
                    );
                })}
            </div>
        </section>
    );
}
