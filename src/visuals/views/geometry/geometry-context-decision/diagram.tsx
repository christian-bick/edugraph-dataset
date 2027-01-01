import type {DesignDimensions, DesignSegment, GeometricDesignRelationProblem} from '../../../../types/geometric-design-relations.ts';
import type {PlaneCoordinatePair as Point} from '../../../../types/geometry-problems.ts';

const blue = '#19577e', amber = '#9b4213';
const xy = ([x, y]: Point) => x + ',' + y;

function Lines({first, second, mirror}: {first: DesignSegment; second: DesignSegment; mirror: boolean}) {
    // Stretch the canvas, then use an isotropic coordinate scale within it.
    const draw = ([x, y]: Point): Point => [300 + x * 21, 138 - y * 21];
    return <svg viewBox="0 0 600 276" className="block h-auto w-full rounded-md border border-slate-200 bg-slate-50"
        role="img" aria-label={mirror ? 'Mounting bars on the left and right of a centerline' : 'A reference rail and a proposed rail on a marked floor'}>
        <rect x="139" y="12" width="322" height="251" rx="8" fill={mirror ? '#f0e2d5' : '#e5eced'} />
        {Array.from({length: 13}, (_, index) => {
            const tick = index - 6, [x, y] = draw([tick, tick]);
            return <path key={tick} d={`M${x} 12V263M139 ${y}H461`} stroke="#c6d1d6" strokeWidth=".8" />;
        })}
        {mirror && <path d="M300 12V263" stroke="#74518c" strokeDasharray="5 4" strokeWidth="2" />}
        {[first, second].map((line, index) => {
            const color = index === 0 ? blue : amber;
            return <g key={color} fill={color}>
                <polyline points={line.map(point => xy(draw(point))).join(' ')} stroke={color} strokeWidth="7" strokeLinecap="round" />
                {line.map(point => {
                    const [x, y] = draw(point);
                    return <circle key={xy(point)} cx={x} cy={y} r="4" stroke="white" strokeWidth="1.5" />;
                })}
            </g>;
        })}
        <text x="16" y="26" fill={blue} fontSize="16" fontWeight="bold">{mirror ? 'Left bar' : 'Reference rail'}</text>
        <text x="484" y="26" fill={amber} fontSize="16" fontWeight="bold">{mirror ? 'Right bar' : 'Proposed rail'}</text>
    </svg>;
}

function Panel({size, center, factor, label, unit, first}: {
    size: DesignDimensions; center: number; factor: number; label: string; unit: string; first: boolean;
}) {
    const [width, height] = size;
    const w = width * factor, h = height * factor;
    const x = center - w / 2, y = 148 - h / 2;
    const color = first ? blue : amber;
    return <g fill={color}>
        <text x={center} y="30" textAnchor="middle" fontSize="18" fontWeight="bold">{label}</text>
        <rect x={x} y={y} width={w} height={h} rx="2" fill={first ? '#d4e5ef' : '#f7dec6'} stroke={color} strokeWidth="2.5" />
        <path d={`M${x} ${y - 11}v-4h${w}v4M${x - 11} ${y}h-4v${h}h4`} stroke={color} strokeWidth="1.5" fill="none" />
        <text x={center} y={y - 19} textAnchor="middle" fontSize="15">{width} {unit}</text>
        <text x={x - 20} y={y + h / 2 + 5} textAnchor="end" fontSize="15">{height} {unit}</text>
    </g>;
}

function Rectangles({first, second, scale}: {first: DesignDimensions; second: DesignDimensions; scale: boolean}) {
    const shared = Math.min(20, 130 / Math.max(...first, ...second));
    const firstFactor = scale ? Math.min(23, 140 / Math.max(...first)) : shared;
    const secondFactor = scale ? Math.min(16, 140 / Math.max(...second)) : shared;
    return <svg viewBox="0 0 600 270" className="block h-auto w-full rounded-md border border-slate-200 bg-slate-50"
        role="img" aria-label={scale ? 'Measured room and proposed scale plan with dimensions' : 'The dimensioned opening and the cut panel'}>
        <path d="M300 45V240" stroke="#cbd5e1" />
        <Panel size={first} center={165} factor={firstFactor} label={scale ? 'Actual room' : 'Opening'} unit={scale ? 'm' : 'cm'} first />
        <Panel size={second} center={465} factor={secondFactor} label={scale ? 'Drawing' : 'Cut panel'} unit="cm" first={false} />
    </svg>;
}

export function GeometricDesignDiagram({data}: {data: GeometricDesignRelationProblem}) {
    switch (data.task) {
        case 'mirror': return <Lines first={data.left} second={data.right} mirror />;
        case 'fit': return <Rectangles first={data.opening} second={data.part} scale={false} />;
        case 'scale': return <Rectangles first={data.room} second={data.plan} scale />;
        case 'parallel': case 'perpendicular': return <Lines first={data.reference} second={data.proposed} mirror={false} />;
    }
}
