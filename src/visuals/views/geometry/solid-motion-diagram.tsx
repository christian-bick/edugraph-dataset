import type {MarkedMotionSolid, SolidMotionPoint, SolidRigidMotion} from '../../../types/solid-rigid-motion.ts';

type Point = readonly [x: number, y: number];
const accent = '#a13a08';
const motionColor = '#7951a0';
const space = [-12, 12] as const;
const lines = [-12, -9, -6, -3, 0, 3, 6, 9, 12];

function project([x, y, z]: SolidMotionPoint): Point {
    return [236 + 9 * (x - y), 151 + 3.8 * (x + y) - 13 * z];
}

function path(points: readonly Point[], close = false): string {
    return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join('') + (close ? 'z' : '');
}

function segment(a: SolidMotionPoint, b: SolidMotionPoint): string {
    return path([project(a), project(b)]);
}

function arrowhead([x0, y0]: Point, [x, y]: Point, size: number): string {
    const length = Math.hypot(x - x0, y - y0);
    const ux = (x - x0) / length, uy = (y - y0) / length;
    return path([[x, y], [x - ux * size + uy * size * 0.53, y - uy * size - ux * size * 0.53],
        [x - ux * size - uy * size * 0.53, y - uy * size + ux * size * 0.53]], true);
}

function Axis({end, name}: {end: SolidMotionPoint; name: string}) {
    const origin = project([0, 0, 0]), tip = project(end);
    return <g fill="#42566a">
        <path d={path([origin, tip])} fill="none" stroke="#64788a" strokeWidth="1.5" />
        <path d={arrowhead(origin, tip, 6)} />
        <text x={tip[0] + (name === 'y' ? -12 : 7)} y={tip[1] + (name === 'z' ? 8 : 10)} fontSize="12" fontWeight="bold">{name}</text>
    </g>;
}

function CoordinateFloor() {
    const [min, max] = space;
    return <>
        <path d={path(([[min, min, 0], [max, min, 0], [max, max, 0], [min, max, 0]] as const).map(project), true)}
            fill="#f3f6f7" stroke="#d3dce2" />
        <g fill="none" stroke="#d3dce2" strokeWidth="0.8">{lines.map(line => <path key={line}
            d={segment([min, line, 0], [max, line, 0]) + segment([line, min, 0], [line, max, 0])} />)}</g>
        <Axis end={[max, 0, 0]} name="x" /><Axis end={[0, max, 0]} name="y" /><Axis end={[0, 0, 8]} name="z" />
    </>;
}

function MotionReference({motion}: {motion: SolidRigidMotion}) {
    const [min, max] = space;
    const paint = {stroke: motionColor, strokeWidth: 2};
    switch (motion.kind) {
        case 'rotation': {
            const [x, y] = motion.axisThrough;
            const arc = Array.from({length: 9}, (_, index) => {
                const angle = motion.quarterTurn * index * Math.PI / 16;
                return project([x + 2.8 * Math.cos(angle), y + 2.8 * Math.sin(angle), 0]);
            });
            return <g data-reference="rotation">
                <path d={segment([x, y, 0], [x, y, 8])} {...paint} strokeDasharray="5 4" />
                <path d={path(arc)} {...paint} fill="none" />
                <path d={arrowhead(arc[7]!, arc[8]!, 7)} fill={motionColor} />
            </g>;
        }
        case 'reflection': {
            const planeCorner = (along: number, z: number): SolidMotionPoint =>
                motion.axis === 'x' ? [motion.coordinate, along, z] : [along, motion.coordinate, z];
            const base = segment(planeCorner(min, 0), planeCorner(max, 0));
            const face = [planeCorner(min, 0), planeCorner(max, 0), planeCorner(max, 7), planeCorner(min, 7)];
            return <g data-reference="reflection">
                <path d={path(face.map(project), true)} {...paint} fill="#b9a2d0" fillOpacity=".30" strokeWidth="1.2" strokeDasharray="5 4" />
                <path d={base} {...paint} fill="none" />
            </g>;
        }
        case 'translation': {
            const [dx, dy, dz] = motion.displacement;
            const start = project([4, -5, 0]);
            const end = project([4 + dx, -5 + dy, dz]);
            return <g data-reference="translation">
                <path d={path([start, end])} {...paint} fill="none" />
                <circle cx={start[0]} cy={start[1]} r="2.5" fill={motionColor} />
                <path d={arrowhead(start, end, 8)} fill={motionColor} />
            </g>;
        }
    }
}

function BoxAndArrow({solid, initial}: {solid: MarkedMotionSolid; initial: boolean}) {
    const {box: {origin: [x, y, z], lengths: [width, depth, height]}, arrow} = solid;
    const right = x + width, far = y + depth, top = z + height;
    const faceA = [[x, far, z], [right, far, z], [right, far, top], [x, far, top]] as const;
    const faceB = [[right, y, z], [right, far, z], [right, far, top], [right, y, top]] as const;
    const roof = [[x, y, top], [right, y, top], [right, far, top], [x, far, top]] as const;
    const shadow = [[x, y, 0], [right, y, 0], [right, far, 0], [x, far, 0]] as const;
    const tail = project(arrow.tail), tip = project(arrow.tip);
    return <g data-role={initial ? 'source-solid' : 'image-solid'}>
        {z > 0 && <g>
            <path d={path(shadow.map(project), true)} fill="#d2dde4" />
            <path d={segment([right, far, 0], [right, far, z])} stroke="#5d778a" strokeDasharray="3 3" />
        </g>}
        <path d={path(faceA.map(project), true)} fill="#97b1c6" stroke="#354d5e" strokeWidth="1.5" />
        <path d={path(faceB.map(project), true)} fill="#7295ae" stroke="#354d5e" strokeWidth="1.5" />
        <path d={path(roof.map(project), true)} fill="#dae6ee" stroke="#354d5e" strokeWidth="1.5" />
        <path d={path([tail, tip])} stroke={accent} strokeWidth="3.5" />
        <path d={arrowhead(tail, tip, 8)} fill={accent} />
        <circle cx={tail[0]} cy={tail[1]} r="2.8" fill={accent} stroke="#f8fafc" strokeWidth=".7" />
    </g>;
}

export function SolidMotionDiagram({solid, motion, initial}: {solid: MarkedMotionSolid; motion: SolidRigidMotion; initial: boolean}) {
    return <figure className="min-w-0 overflow-hidden rounded-md border border-slate-200 bg-slate-50">
        <figcaption className="px-3 pt-2 text-sm font-semibold text-slate-700">{initial ? 'Starting position' : 'Predicted image'}</figcaption>
        <svg viewBox="0 9 472 245" className="block h-auto w-full" role="img"
            aria-label={initial ? 'Starting solid with a marked arrow and the movement reference' : 'Transformed solid with the relocated arrow'}>
            <CoordinateFloor /><MotionReference motion={motion} /><BoxAndArrow solid={solid} initial={initial} />
        </svg>
    </figure>;
}
