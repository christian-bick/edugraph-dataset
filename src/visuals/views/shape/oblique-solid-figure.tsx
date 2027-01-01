import type {ObliquePoint, ObliqueSolidProjection} from './oblique-solid-projection.ts';

const width = 560, plateHeight = 251;
const ink = '#233b53';
const guide = '#64748b';
const accent = '#1554a0';

type Plot = (point: ObliquePoint) => ObliquePoint;

function layout(drawing: ObliqueSolidProjection) {
    const points = [...drawing.points.values(), ...drawing.local];
    const maxX = Math.max(...points.map(point => point.x));
    const minX = Math.min(...points.map(point => point.x));
    const maxY = Math.max(...points.map(point => point.y));
    const minY = Math.min(...points.map(point => point.y));
    const scale = Math.min(42, (width - 210) / (maxX - minX), (plateHeight - 80) / (maxY - minY));
    const originX = (width - 24 - (maxX + minX) * scale) / 2;
    const originY = (plateHeight + (maxY + minY) * scale) / 2;
    return {
        scale, originX, originY,
        plot: (point: ObliquePoint) => ({x: originX + point.x * scale, y: originY - point.y * scale})
    };
}

function polygon(ids: readonly string[], lookup: ReadonlyMap<string, ObliquePoint>, plot: Plot) {
    return ids.map(id => {
        const {x, y} = plot(lookup.get(id)!);
        return `${x},${y}`;
    }).join(' ');
}

function Arrow({vector, title}: {vector: ObliquePoint; title: string}) {
    const length = Math.hypot(vector.x, vector.y);
    const x = vector.x * 36 / length, y = -vector.y * 36 / length;
    const ux = x / 36, uy = y / 36;
    return <g transform="translate(55 200)" aria-label={title} fill={guide} stroke={guide} data-role="oblique-direction">
        <line x1="0" y1="0" x2={x} y2={y} strokeWidth="2" />
        <path d={`M${x} ${y}l${-8 * ux + 3 * uy} ${-8 * uy - 3 * ux}L${x - 8 * ux - 3 * uy} ${y - 8 * uy + 3 * ux}z`} />
        <text x="0" y="21" fontSize="12" textAnchor="middle" stroke="none">{title}</text>
    </g>;
}

type Anchor = Readonly<{id: string; position: ObliquePoint; foot?: boolean}>;
type Box = Readonly<{x: number; y: number; width: number; height: number}>;
const offsets = [[9, -18], [-9, -18], [9, 8], [-9, 8], [0, -27], [0, 17], [17, -8], [-17, -8]] as const;
const padded = (point: ObliquePoint): Box => ({x: point.x - 6, y: point.y - 6, width: 12, height: 12});
const intersects = (a: Box, b: Box) =>
    a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

function CornerLabels({anchors}: {anchors: readonly Anchor[]}) {
    const used: Box[] = anchors.map(anchor => padded(anchor.position));
    return anchors.map(({id, position: {x, y}, foot}) => {
        const labelWidth = id.length * 8 + 4;
        const candidates = offsets.map(([dx, dy]): Box => ({
            x: x + dx - (dx < 0 ? labelWidth : dx === 0 ? labelWidth / 2 : 0), y: y + dy,
            width: labelWidth, height: 15
        }));
        const box = candidates.find(candidate => used.every(other => !intersects(candidate, other))) ?? candidates[0]!;
        used.push(box);
        return <g key={id} data-role={foot ? 'oblique-foot' : 'oblique-vertex'} data-vertex={id}>
            {foot ? <path d={`M${x - 3} ${y - 3}l6 6m-6 0l6 -6`} stroke={guide} strokeWidth="1.5" />
                : <circle cx={x} cy={y} r="2.9" fill={ink} />}
            <text x={box.x + 2} y={box.y + 12} fill={foot ? guide : ink} fontWeight={foot ? 400 : 700}
                fontSize="14" paintOrder="stroke" stroke="white" strokeWidth="3" strokeLinejoin="round">{id}</text>
        </g>;
    });
}

function DepthGauge({depth, scale}: {depth: number; scale: number}) {
    const y = plateHeight + 15, left = 95, right = left + depth * scale;
    return <g data-role="oblique-depth-gauge" stroke={guide} fill={guide}>
        <path d={`M${left} ${y - 4}v8m0 -4h${right - left}m0 -4v8`} fill="none" strokeWidth="2" />
        <text x={right + 12} y={y + 5} fontSize="13" stroke="none">Full solid depth</text>
    </g>;
}

function ProjectedEdge({edge, points, plot, highlight = false}: {
    edge: ObliqueSolidProjection['edges'][number]; points: ReadonlyMap<string, ObliquePoint>; plot: Plot; highlight?: boolean;
}) {
    const [a, b] = edge.vertexIds.map(id => plot(points.get(id)!));
    const stroke = highlight ? accent : edge.visible ? ink : guide;
    return <line data-role={highlight ? undefined : 'oblique-edge'} data-hidden={highlight ? undefined : !edge.visible}
        x1={a!.x} y1={a!.y} x2={b!.x} y2={b!.y} stroke={stroke}
        strokeWidth={highlight ? 3 : edge.visible ? 2 : 1.65} strokeDasharray={edge.visible ? undefined : '5 4'} />;
}

export function ObliqueSolidFigure({drawing, construction, starter = false, highlightBases = false}: {
    drawing: ObliqueSolidProjection; construction?: boolean; starter?: boolean; highlightBases?: boolean;
}) {
    const {scale, plot, originX, originY} = layout(drawing);
    const {front, ray, points, faces, edges, local, offFront} = drawing;
    const facePoints = starter ? new Map(local.map(point => [point.id, point])) : points;
    const anchors: Anchor[] = [...facePoints].filter(([id]) => !starter || front.vertexIds.includes(id))
        .map(([id, point]) => ({id, position: plot(point)}));
    if (starter) anchors.push(...offFront.filter(point => point.separate)
        .map(point => ({id: point.startId, position: plot(point), foot: true})));
    const fullDepth = Math.max(...offFront.map(point => point.depth));

    return <figure className="rounded-md border border-slate-200 bg-white">
        <figcaption className="px-3 pt-2 text-sm font-semibold text-slate-700">
            {starter ? 'Front face in true shape' : 'Oblique projection'}
        </figcaption>
        <svg viewBox={`0 0 ${width} ${plateHeight + (construction ? 35 : 0)}`}
            className="mx-auto block h-auto w-full max-w-[560px]" role="img"
            aria-label={starter ? 'True-size front face, construction points and full-depth gauge' : 'Oblique drawing of a solid'}
            data-role={starter ? 'oblique-starter' : 'oblique-solid'}>
            {construction && <g stroke="#e2e8f0" strokeWidth=".65">
                {Array.from({length: 1 + Math.floor(480 / scale)}, (_, i) => {
                    const x = 70 + (originX - 70) % scale + i * scale;
                    return <line key={i} x1={x} y1="8" x2={x} y2={plateHeight - 5} />;
                })}
                {Array.from({length: 1 + Math.floor((plateHeight - 12) / scale)}, (_, i) => {
                    const y = 8 + (originY - 8) % scale + i * scale;
                    return <line key={i} x1="74" y1={y} x2={width - 14} y2={y} />;
                })}
            </g>}
            <Arrow vector={construction ? {x: ray.run, y: ray.rise} : drawing.vertical}
                title={construction ? 'Receding' : 'Up in the solid'} />
            {starter ? <polygon points={polygon(front.vertexIds, facePoints, plot)} fill="#e7f2fe" fillOpacity=".68"
                stroke={ink} strokeWidth="2" data-role="oblique-front-face" />
                : <>
                    {faces.filter(face => face.visible).map(face => <polygon key={face.faceId} data-role="oblique-visible-face"
                        data-face={face.faceId} points={polygon(face.vertexIds, points, plot)}
                        fill={face.faceId === front.faceId ? '#e5f1fc' : '#f1f5f9'} />)}
                    {edges.map(edge => <ProjectedEdge key={edge.edgeId} edge={edge} points={points} plot={plot} />)}
                    {highlightBases && drawing.data.baseFaceIds.map(faceId => <g key={faceId} data-role="oblique-base">
                        {edges.filter(edge => edge.incidences.some(pair => pair.faceId === faceId))
                            .map(edge => <ProjectedEdge key={edge.edgeId} edge={edge} points={points} plot={plot} highlight />)}
                    </g>)}
                </>}
            <CornerLabels anchors={anchors} />
            {construction && <DepthGauge depth={fullDepth} scale={scale} />}
        </svg>
    </figure>;
}
