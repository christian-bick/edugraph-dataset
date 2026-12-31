import type {TriangleLatticePoint} from '../../../types/plane-model-parts.ts';
import type {ShapeModelDissectionProblem} from '../../../types/shape-model-dissection.ts';
import {polygonPoints, type Point} from '../measure/volume-unit-cube-helpers.ts';
import {netNumber} from './polyhedral-net-format.tsx';

type Tiles = Extract<ShapeModelDissectionProblem, {model: 'tiles'}>;
type Boundary = Extract<ShapeModelDissectionProblem, {model: 'boundary'}>;

const tileName = (index: number): string => String.fromCharCode(65 + index);
const projectTile = ([column, row]: TriangleLatticePoint, size: number): Point =>
    ({x: (column + row / 2) * size, y: -row * Math.sqrt(3) / 2 * size});

const centerOf = (points: readonly Point[]): Point => ({
    x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
    y: points.reduce((sum, point) => sum + point.y, 0) / points.length
});

function JoinLine({start, end, mark, role}: {start: Point; end: Point; mark: boolean; role: string}) {
    return <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke={mark ? '#b45309' : '#475569'}
        strokeWidth={mark ? 4 : 1.6} strokeLinecap="round" data-role={role} />;
}

export function AssembledInvestigationTiles({data, digital}: {data: Tiles; digital: boolean}) {
    const project = (point: TriangleLatticePoint) => projectTile(point, 66);
    const [start, end] = data.contact.edge.map(project);
    return (
        <svg viewBox="-82 -74 164 148" className="mx-auto h-[178px] w-full" role="img"
            aria-label="Assembled triangular tiles with one marked join" data-role="assembled-tiles">
            {!digital && <polygon points={polygonPoints(data.boundary.map(point => {
                const {x, y} = project(point);
                return {x, y: y + 4};
            }))} fill="#146638" fillOpacity=".42" />}
            {data.tiles.map((tile, index) => {
                const points = tile.map(project);
                const label = centerOf(points);
                return <g key={index}>
                    <polygon points={polygonPoints(points)} fill={digital ? '#bae6fd' : '#77b990'}
                        stroke={digital ? '#0369a1' : '#166534'} strokeWidth="1.5" />
                    <text x={label.x} y={label.y + 4} textAnchor="middle" fill="#143d34" fontWeight="700" fontSize="13">
                        {tileName(index)}
                    </text>
                </g>;
            })}
            <JoinLine start={start!} end={end!} mark role="assembled-contact" />
        </svg>
    );
}

export function SeparatedInvestigationTiles({data, digital, solved}: {data: Tiles; digital: boolean; solved: boolean}) {
    return (
        <section data-role="separated-parts" className="rounded-lg border border-slate-200 bg-white p-2">
            <h2 className="text-center font-semibold">Separated tiles</h2>
            <div className="mt-1 grid grid-cols-3 gap-1">
                {data.tiles.map((tile, index) => {
                    const scaled = tile.map(point => projectTile(point, 37));
                    const center = centerOf(scaled);
                    const project = (point: TriangleLatticePoint): Point => {
                        const {x, y} = projectTile(point, 37);
                        return {x: x - center.x, y: y - center.y};
                    };
                    const [start, end] = data.contact.edge.map(project);
                    return (
                        <figure key={index} className="rounded border border-slate-200 p-1 text-center">
                            <svg viewBox="-32 -26 64 52" className="mx-auto h-12 w-full" role="img"
                                aria-label={`Tile ${tileName(index)}`} data-role="separated-tile">
                                <polygon points={polygonPoints(tile.map(project))} fill={digital ? '#bae6fd' : '#77b990'}
                                    stroke={digital ? '#0369a1' : '#166534'} strokeWidth="1.5" />
                                {solved && data.contact.tileIndices.includes(index) &&
                                    <JoinLine start={start!} end={end!} mark role="matching-tile-edge" />}
                            </svg>
                            <figcaption className="text-sm font-semibold">{tileName(index)}</figcaption>
                        </figure>
                    );
                })}
            </div>
        </section>
    );
}

export function tileContactExplanation(data: Tiles): string {
    const [first, second] = data.contact.tileIndices.map(tileName);
    return `Tiles ${first} and ${second} met along the marked edge. The two edges went from the center to the same corner on the outside.`;
}

export function ConnectedInvestigationNet({data}: {data: Boundary}) {
    const {faces, hinges} = data.polyhedron.net;
    const points = faces.flatMap(face => face.vertices.map(({point}) => ({x: netNumber(point.x), y: netNumber(point.y)})));
    const minX = Math.min(...points.map(({x}) => x));
    const maxX = Math.max(...points.map(({x}) => x));
    const minY = Math.min(...points.map(({y}) => y));
    const maxY = Math.max(...points.map(({y}) => y));
    const scale = Math.min(290 / (maxX - minX), 110 / (maxY - minY));
    const project = (point: typeof faces[number]['vertices'][number]['point']): Point => ({
        x: (320 - (maxX - minX) * scale) / 2 + (netNumber(point.x) - minX) * scale,
        y: (140 - (maxY - minY) * scale) / 2 + (maxY - netNumber(point.y)) * scale
    });
    return (
        <figure className="mx-auto w-full max-w-[390px] rounded-lg border border-slate-200 bg-slate-50 p-2 text-center">
            <figcaption className="font-semibold">Net of the box</figcaption>
            <svg viewBox="0 0 320 140" className="w-full" role="img" aria-label="Connected box net with all six faces"
                data-role="investigation-net">
                {faces.map(face => {
                    const vertices = face.vertices.map(({point}) => project(point));
                    const label = centerOf(vertices);
                    return <g key={face.faceId}>
                        <polygon points={polygonPoints(vertices)} fill="#ede9fe" stroke="#52525b" strokeWidth="1.3" />
                        <text x={label.x} y={label.y + 3} textAnchor="middle" fill="#312e81" fontSize="10">
                            {face.faceId}
                        </text>
                    </g>;
                })}
                {hinges.map(({incidences: [contact], solidEdgeId}) => {
                    const face = faces.find(({faceId}) => faceId === contact.faceId)!;
                    const edge = data.polyhedron.solid.edges.find(({edgeId}) => edgeId === solidEdgeId)!;
                    const points = edge.vertexIds.map(id => project(face.vertices.find(vertex => vertex.solidVertexId === id)!.point));
                    return <line key={solidEdgeId} x1={points[0]!.x} y1={points[0]!.y} x2={points[1]!.x} y2={points[1]!.y}
                        stroke="#4338ca" strokeWidth="1.7" strokeDasharray="4 3" />;
                })}
            </svg>
        </figure>
    );
}

export function DetachedInvestigationFaces({data}: {data: Boundary}) {
    const {polyhedron, faceContact, bounds} = data;
    const edge = polyhedron.solid.edges.find(({edgeId}) => edgeId === faceContact.solidEdgeId)!;
    const scale = 66 / Math.max(bounds.columns, bounds.rows, bounds.layers);
    return (
        <section data-role="separated-parts" className="rounded-lg border border-slate-200 bg-white p-2">
            <h2 className="text-center font-semibold">Separated faces</h2>
            <div className="mt-1 grid grid-cols-3 gap-1">
                {polyhedron.net.faces.map(face => {
                    const planar = face.vertices.map(vertex => ({id: vertex.solidVertexId,
                        x: netNumber(vertex.point.x), y: -netNumber(vertex.point.y)}));
                    const center = centerOf(planar);
                    const points = planar.map(vertex => ({id: vertex.id, x: (vertex.x - center.x) * scale,
                        y: (vertex.y - center.y) * scale}));
                    const marked = faceContact.incidences.some(({faceId}) => faceId === face.faceId);
                    const contact = marked ? edge.vertexIds.map(id => points.find(point => point.id === id)!) : [];
                    return (
                        <figure key={face.faceId} className="rounded border border-slate-200 p-1 text-center">
                            <svg viewBox="-38 -38 76 76" className="mx-auto h-14 w-full" role="img"
                                aria-label={`Detached ${face.faceId} face`} data-role="separated-face">
                                <polygon points={polygonPoints(points)} fill="#ede9fe" stroke="#52525b" strokeWidth="1.5" />
                                {marked && <JoinLine start={contact[0]!} end={contact[1]!} mark role="matching-face-edge" />}
                            </svg>
                            <figcaption className="text-sm font-semibold capitalize">{face.faceId}</figcaption>
                        </figure>
                    );
                })}
            </div>
        </section>
    );
}

export function faceContactExplanation(data: Boundary): string {
    const [first, second] = data.faceContact.incidences;
    return `The ${first.faceId} and ${second.faceId} faces shared the marked edge in the closed box. Their highlighted edges coincide when folded.`;
}
