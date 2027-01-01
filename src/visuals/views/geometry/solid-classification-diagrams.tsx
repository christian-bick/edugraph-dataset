import type {GeometryClassificationPoint as Point, SolidFamilyShape} from '../../../types/geometry-classification.ts';

type Dimensions = {radius: number; height: number};
type Polyhedron = SolidFamilyShape & Dimensions & {family: 'prism' | 'pyramid'; baseRotationDegrees: number};
type Revolved = SolidFamilyShape & Dimensions & {family: 'cylinder' | 'cone'};
const palette = ['#bfdbfe', '#93c5fd', '#60a5fa', '#9ec5fa', '#b0c9fa'];

const projectedArea = (face: readonly Point[]) => face.reduce((sum, [x, y], i) => {
    const [nextX, nextY] = face[(i + 1) % face.length]!;
    return sum + x * nextY - y * nextX;
}, 0);

function PolyhedronFaces({shape}: {shape: Polyhedron}) {
    const {family, radius, height, baseSides, baseRotationDegrees} = shape;
    const apex = [0, -height / 2] as const;
    const projections = [0, 14, 28].map(bearing => {
        const base = (vertical: number): Point[] => Array.from({length: baseSides}, (_, index) => {
            const angle = (baseRotationDegrees + bearing + index * 360 / baseSides) * Math.PI / 180;
            return [radius * Math.cos(angle), -vertical + radius * Math.sin(angle) * 0.43];
        });
        const lower = base(-height / 2);
        const upper = base(height / 2);
        const sides = lower.map((point, index) => {
            const next = (index + 1) % baseSides;
            return family === 'prism' ? [point, lower[next]!, upper[next]!, upper[index]!] : [point, lower[next]!, apex];
        });
        return {lower, upper, sides, clearance: Math.min(...sides.map(face => Math.abs(projectedArea(face))))};
    });
    // Choose a view direction that keeps side faces away from edge-on projections.
    const {lower, upper, sides} = projections.sort((a, b) => b.clearance - a.clearance)[0]!;
    const faces = family === 'prism' ? [...sides, upper] : sides;
    const visible = faces.map(face => projectedArea(face) > 0.01);
    const hiddenEdges = lower.flatMap((point, index) => {
        const next = (index + 1) % baseSides;
        const previous = (index + baseSides - 1) % baseSides;
        if (visible[index]) return [];
        return visible[previous] ? [[point, lower[next]!]]
            : [[point, lower[next]!], [point, family === 'prism' ? upper[index]! : apex]];
    });
    return <>
        {faces.map((face, index) => visible[index] && <polygon key={index}
            points={face.map(point => point.join(',')).join(' ')}
            fill={family === 'prism' && index === baseSides ? '#e0edff' : palette[index % palette.length]}
            stroke="#1e3a8a" strokeWidth="1.7" strokeLinejoin="round" />)}
        {hiddenEdges.map(([start, end], index) => <line key={index} x1={start![0]} y1={start![1]} x2={end![0]} y2={end![1]}
            stroke="#26497d" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.72" />)}
    </>;
}

function RevolvedSurfaces({shape, tone}: {shape: Revolved; tone: string}) {
    const {family, radius, height} = shape;
    const half = height / 2, ry = radius * 0.43;
    if (family === 'cylinder') {
        return <>
            <path d={`M ${-radius} ${-half} V ${half} A ${radius} ${ry} 0 0 0 ${radius} ${half} V ${-half}
                A ${radius} ${ry} 0 0 0 ${-radius} ${-half} Z`}
                fill={`url(#${tone})`} stroke="#1e3a8a" strokeWidth="1.7" />
            <ellipse cx="0" cy={-half} rx={radius} ry={ry} fill="#e0edff" stroke="#1e3a8a" strokeWidth="1.7" />
            <path d={`M ${-radius} ${half} A ${radius} ${ry} 0 0 1 ${radius} ${half}`}
                fill="none" stroke="#26497d" strokeDasharray="3 3" />
        </>;
    }
    // The lines from the apex touch the projected ellipse at its two tangent points.
    const tangentX = radius * Math.sqrt(1 - (ry / height) ** 2);
    const tangentY = half - ry * ry / height;
    return <>
        <path d={`M 0 ${-half} L ${-tangentX} ${tangentY} A ${radius} ${ry} 0 1 0 ${tangentX} ${tangentY} Z`}
            stroke="#1e3a8a" strokeWidth="1.7" strokeLinejoin="round" fill={`url(#${tone})`} />
        <path d={`M ${-tangentX} ${tangentY} A ${radius} ${ry} 0 0 1 ${tangentX} ${tangentY}`}
            fill="none" stroke="#26497d" strokeDasharray="3 3" />
    </>;
}

export function SolidClassificationDiagram({shape, label, seed, index}: {
    shape: SolidFamilyShape; label: string; seed: number; index: number;
}) {
    const tone = `solid-tone-${label}`, glow = `solid-glow-${label}`;
    const appearance = ((seed >>> 0) + index * 101) >>> 0;
    const radius = 22 + index * 6 + appearance % 5;
    const height = 55 + appearance % 38;
    const tiltDegrees = (index === 1 ? 1 : -1) * (16 + appearance % 23);
    return <svg viewBox="-83 -82 166 164" role="img" aria-label={`Solid ${label}`} className="mx-auto w-full max-w-[190px]">
        <defs>
            <linearGradient id={tone}>
                <stop offset="0" stopColor="#bfdbfe" />
                <stop offset="0.52" stopColor="#93c5fd" />
                <stop offset="1" stopColor="#528ddd" />
            </linearGradient>
            <radialGradient id={glow} cx="35%" cy="35%" r="74%">
                <stop offset="0" stopColor="#e0edff" />
                <stop offset="0.62" stopColor="#8ebbf5" />
                <stop offset="1" stopColor="#528ddd" />
            </radialGradient>
        </defs>
        <g transform={`rotate(${tiltDegrees})`}>
            {'baseSides' in shape ? <PolyhedronFaces shape={{...shape, radius, height, baseRotationDegrees: appearance % 360}} />
                : shape.family === 'sphere' ? <circle r={radius} fill={`url(#${glow})`} stroke="#1e3a8a" strokeWidth="1.7" />
                    : <RevolvedSurfaces shape={{family: shape.family, radius, height}} tone={tone} />}
        </g>
    </svg>;
}
