import type {ReactNode} from 'react';
import type {CompositePrismVolumeProblem, JoinedPrismMeasuresProblem} from '../../../types/problems.ts';
import {polygonPoints, type Point} from './volume-unit-cube-helpers.ts';

type Coord = readonly [x: number, depth: number, height: number];
type Face = Readonly<{key: string; coords: readonly Coord[]; fill: string}>;
type Figure = CompositePrismVolumeProblem | JoinedPrismMeasuresProblem;
type Project = (coord: Coord) => Point;
const colors = {front: '#dbeafe', top: '#eef2ff', side: '#a5b4fc', first: '#bfdbfe', second: '#fde68a',
    firstSide: '#93c5fd', secondSide: '#fbbf24', outline: '#243c52'};
const depthAxis = {run: 0.62, rise: 0.45};

function projection(width: number, height: number, depth: number): Project {
    const scale = Math.min(344 / (width + depth * depthAxis.run), 153 / (height + depth * depthAxis.rise));
    const startX = (500 - (width + depth * depthAxis.run) * scale) / 2;
    return ([x, y, z]) => ({x: startX + (x + y * depthAxis.run) * scale, y: 198 - (z + y * depthAxis.rise) * scale});
}

function ProjectionFaces({faces, project}: {faces: readonly Face[]; project: Project}) {
    return <>{faces.map(({key, coords, fill}) => <polygon key={key} data-solid-face={key} points={polygonPoints(coords.map(project))}
        fill={fill} stroke={colors.outline} strokeWidth={2} strokeLinejoin="round" />)}</>;
}

function DiagramLabel({point, dx = 0, dy = 0, children}: {point: Point; dx?: number; dy?: number; children: ReactNode}) {
    return <text x={point.x + dx} y={point.y + dy} fill="#16293a" fontSize="14" fontWeight="600" textAnchor="middle"
        dominantBaseline="middle" paintOrder="stroke" stroke="#fff" strokeWidth="4" strokeLinejoin="round">{children}</text>;
}

function CubeStack({data, partitioned, story}: {data: Extract<JoinedPrismMeasuresProblem, {assembly: 'cubes'}>; partitioned: boolean; story: boolean}) {
    const {lowerEdge: lower, upperEdge: upper, unit} = data;
    const rise = lower + upper;
    const project = projection(lower, rise, lower);
    const faces: Face[] = [
        {key: 'lower-top-exposed', fill: colors.top, coords: [[0, upper, lower], [upper, upper, lower], [upper, 0, lower], [lower, 0, lower], [lower, lower, lower], [0, lower, lower]]},
        {key: 'lower-side', fill: partitioned ? colors.firstSide : colors.side, coords: [[lower, 0, 0], [lower, lower, 0], [lower, lower, lower], [lower, 0, lower]]},
        {key: 'upper-side', fill: partitioned ? colors.secondSide : colors.side, coords: [[upper, 0, lower], [upper, upper, lower], [upper, upper, rise], [upper, 0, rise]]},
        {key: 'upper-top', fill: colors.top, coords: [[0, 0, rise], [upper, 0, rise], [upper, upper, rise], [0, upper, rise]]}
    ];
    if (partitioned) faces.push(
        {key: 'lower-front', fill: colors.first, coords: [[0, 0, 0], [lower, 0, 0], [lower, 0, lower], [0, 0, lower]]},
        {key: 'upper-front', fill: colors.second, coords: [[0, 0, lower], [upper, 0, lower], [upper, 0, rise], [0, 0, rise]]});
    else faces.push({key: 'joined-front', fill: colors.front, coords: [[0, 0, 0], [lower, 0, 0], [lower, 0, lower], [upper, 0, lower], [upper, 0, rise], [0, 0, rise]]});
    return <svg viewBox="0 0 500 231" className="mx-auto w-full max-w-[500px]" role="img" aria-label="Two unequal cubes joined at one corner"
        data-role="cube-stack" data-partitioned={partitioned}>
        <ProjectionFaces project={project} faces={faces} />
        <DiagramLabel point={project([lower / 2, 0, 0])} dy={16}>{lower} {unit}</DiagramLabel>
        <DiagramLabel point={project([upper / 2, 0, rise])} dy={-16}>{story && !partitioned ? 'Small edge' : `${upper} ${unit}`}</DiagramLabel>
        {partitioned && <>
            <DiagramLabel point={project([lower / 2, 0, lower / 2])}>A</DiagramLabel>
            <DiagramLabel point={project([upper / 2, 0, lower + upper / 2])}>B</DiagramLabel>
        </>}
    </svg>;
}

function TriangularJoin({data, partitioned, story}: {
    data: Extract<JoinedPrismMeasuresProblem, {assembly: 'triangular-prisms'}>; partitioned: boolean; story: boolean;
}) {
    const {leftWidth: left, rightWidth: right, commonHeight: high, leftSlant, rightSlant, depth, unit} = data;
    const width = left + right;
    const project = projection(width, high, depth);
    const faces: Face[] = [];
    // The left face is visible only when the projected depth axis rises more steeply than the left slant.
    if (left * depthAxis.rise > high * depthAxis.run) faces.push({
        key: 'left-slanted-side', fill: partitioned ? colors.firstSide : colors.top,
        coords: [[0, 0, 0], [left, 0, high], [left, depth, high], [0, depth, 0]]
    });
    faces.push({
        key: 'right-slanted-side', fill: partitioned ? colors.secondSide : colors.side,
        coords: [[left, 0, high], [width, 0, 0], [width, depth, 0], [left, depth, high]]
    });
    if (partitioned) faces.push(
        {key: 'left-front', fill: colors.first, coords: [[0, 0, 0], [left, 0, high], [left, 0, 0]]},
        {key: 'right-front', fill: colors.second, coords: [[left, 0, 0], [left, 0, high], [width, 0, 0]]});
    else faces.push({key: 'joined-front', fill: colors.front, coords: [[0, 0, 0], [left, 0, high], [width, 0, 0]]});
    const foot = project([left, 0, 0]), start = project([0, 0, 0]);
    const end = project([width, 0, 0]), apex = project([left, 0, high]);
    const heightX = start.x - 24;
    return <svg viewBox="0 0 500 236" className="mx-auto w-full max-w-[500px]" role="img" aria-label="Joined triangular right prisms with a common triangular end outline"
        data-role="triangular-prism-assembly" data-partitioned={partitioned}>
        <ProjectionFaces project={project} faces={faces} />
        <path d={`M${heightX - 4},${apex.y} h8 m-4,0 V${foot.y} m-4,0 h8`} fill="none" stroke="#475569" strokeWidth="1.5" />
        <path d={`M${start.x},${foot.y + 6} v8 M${foot.x},${foot.y + 6} v8 M${end.x},${foot.y + 6} v8`}
            stroke="#475569" strokeWidth="1.5" />
        <DiagramLabel point={{x: heightX, y: (apex.y + foot.y) / 2}} dx={-12}>{high} {unit}</DiagramLabel>
        <DiagramLabel point={project([left / 2, 0, 0])} dy={20}>{left} {unit}</DiagramLabel>
        <DiagramLabel point={project([left + right / 2, 0, 0])} dy={20}>{right} {unit}</DiagramLabel>
        <DiagramLabel point={project([left, depth / 2, high])} dx={26} dy={-9}>
            {story && !partitioned ? 'Prism depth' : `${depth} ${unit}`}
        </DiagramLabel>
        {data.task === 'surface' && <>
            <DiagramLabel point={project([left / 2, 0, high / 2])} dx={-13} dy={-12}>{leftSlant} {unit}</DiagramLabel>
            <DiagramLabel point={project([left + right / 2, 0, high / 2])} dx={20} dy={-12}>{rightSlant} {unit}</DiagramLabel>
        </>}
        {partitioned && <>
            <path d={`M${foot.x},${foot.y - 7} h7 v7`} fill="none" stroke={colors.outline} />
            <DiagramLabel point={project([2 * left / 3, 0, high / 3])}>A</DiagramLabel>
            <DiagramLabel point={project([left + right / 3, 0, high / 3])}>B</DiagramLabel>
        </>}
    </svg>;
}

function SteppedRectangularJoin({data, partitioned, story}: {data: CompositePrismVolumeProblem; partitioned: boolean; story: boolean}) {
    const [left, right] = data.parts.map(part => part.dimensions);
    const split = left.length, width = split + right.length, depth = left.depth;
    const project = projection(width, Math.max(left.height, right.height), depth);
    const faces: Face[] = [
        {key: 'left-top', fill: colors.top, coords: [[0, 0, left.height], [split, 0, left.height], [split, depth, left.height], [0, depth, left.height]]},
        {key: 'right-top', fill: colors.top, coords: [[split, 0, right.height], [width, 0, right.height], [width, depth, right.height], [split, depth, right.height]]},
        {key: 'right-side', fill: colors.side, coords: [[width, 0, 0], [width, depth, 0], [width, depth, right.height], [width, 0, right.height]]}
    ];
    if (left.height > right.height) faces.push({key: 'exterior-step-face', fill: colors.side,
        coords: [[split, 0, right.height], [split, depth, right.height], [split, depth, left.height], [split, 0, left.height]]});
    if (partitioned) faces.push(
        {key: 'left-front', fill: colors.first, coords: [[0, 0, 0], [split, 0, 0], [split, 0, left.height], [0, 0, left.height]]},
        {key: 'right-front', fill: colors.second, coords: [[split, 0, 0], [width, 0, 0], [width, 0, right.height], [split, 0, right.height]]});
    else faces.push({key: 'joined-front', fill: colors.front,
        coords: [[0, 0, 0], [width, 0, 0], [width, 0, right.height], [split, 0, right.height], [split, 0, left.height], [0, 0, left.height]]});
    const front = project([split, 0, 0]);
    return <svg viewBox="0 0 500 231" className="mx-auto w-full max-w-[500px]" role="img" aria-label="A two-height solid with rectangular faces"
        data-role="rectangular-prism-assembly" data-partitioned={partitioned}>
        <ProjectionFaces project={project} faces={faces} />
        <line x1={front.x} y1={front.y + 5} x2={front.x} y2={front.y + 13} stroke="#475569" />
        <DiagramLabel point={project([split / 2, 0, 0])} dy={16}>{left.length} u</DiagramLabel>
        <DiagramLabel point={project([split + right.length / 2, 0, 0])} dy={16}>{right.length} u</DiagramLabel>
        <DiagramLabel point={project([0, 0, left.height / 2])} dx={-19}>{left.height} u</DiagramLabel>
        <DiagramLabel point={project([width, 0, right.height / 2])} dx={20}>{right.height} u</DiagramLabel>
        <DiagramLabel point={project([width, depth / 2, right.height])} dx={17} dy={-10}>
            {story && !partitioned ? 'Depth' : `${depth} u`}
        </DiagramLabel>
        {partitioned && <>
            <DiagramLabel point={project([split / 2, 0, left.height / 2])}>A</DiagramLabel>
            <DiagramLabel point={project([split + right.length / 2, 0, right.height / 2])}>B</DiagramLabel>
        </>}
    </svg>;
}

export function JoinedPrismDiagram({data, partitioned, story}: {data: Figure; partitioned: boolean; story: boolean}) {
    if (data.kind === 'composite-prism-volume') return <SteppedRectangularJoin data={data} partitioned={partitioned} story={story} />;
    return data.assembly === 'cubes' ? <CubeStack data={data} partitioned={partitioned} story={story} />
        : <TriangularJoin data={data} partitioned={partitioned} story={story} />;
}
