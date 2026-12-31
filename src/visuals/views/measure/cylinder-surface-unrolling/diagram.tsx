import type {CylinderSurfaceProblem} from '../../../../types/curved-solid-surface-problems.ts';

const rim = '#0f766e';
const heightInk = '#4338ca';
const diskFill = '#fef3c7';
const sideFill = '#e0e7ff';

export function CylinderSurfaceDiagram({data, showWidth}: {data: CylinderSurfaceProblem; showWidth: boolean}) {
    const circumference = data.circumferencePiCoefficient * Math.PI;
    const scale = Math.min(330 / circumference, 112 / data.height, 49 / data.radius);
    const width = circumference * scale;
    const height = data.height * scale;
    const radius = data.radius * scale;
    const ellipseDepth = radius * 0.32;
    const cylinderX = 105, netX = 502;
    const top = 181 - height / 2, bottom = top + height;
    const left = netX - width / 2, right = netX + width / 2;
    const cylinderLeft = cylinderX - radius, cylinderRight = cylinderX + radius;
    const bracket = right + 15;
    const widthArrowY = 192;
    const widthLabel = showWidth ? `Width = ${data.circumferencePiCoefficient}π cm` : 'Width = base circumference';

    return <svg viewBox="0 0 740 356" className="w-full rounded-xl border border-slate-200 bg-slate-50"
        role="img" aria-label="Right circular cylinder unrolled into a lateral rectangle with a disk on each long edge">
        <text x={cylinderX} y="24" textAnchor="middle" className="fill-slate-900 text-base font-semibold">Cylinder</text>
        <text x={netX} y="24" textAnchor="middle" className="fill-slate-900 text-base font-semibold">Unrolled surface</text>

        <path d={`M ${cylinderLeft} ${top} V ${bottom} A ${radius} ${ellipseDepth} 0 0 0 ${cylinderRight} ${bottom} V ${top} Z`}
            fill={sideFill} stroke={heightInk} strokeWidth="2" />
        <ellipse cx={cylinderX} cy={top} rx={radius} ry={ellipseDepth} fill={diskFill} stroke={rim} strokeWidth="3" />
        <path d={`M ${cylinderX} ${top} H ${cylinderRight}`} stroke="#92400e" strokeWidth="2" />
        <circle cx={cylinderX} cy={top} r="2.5" fill="#92400e" />
        <text x={cylinderX} y={top - ellipseDepth - 10} textAnchor="middle" className="fill-amber-900 text-sm font-semibold">r = {data.radius} cm</text>
        <text x={cylinderX} y="187" textAnchor="middle" className="fill-indigo-900 text-sm font-semibold">h = {data.height} cm</text>

        <text x="237" y="168" textAnchor="middle" className="fill-slate-700 text-sm font-medium">Unroll</text>
        <path d="M 191 181 H 283 m -9 -6 l 9 6 -9 6" fill="none" stroke="#475569" strokeWidth="2" />

        <circle data-part="top-disk" cx={netX} cy={top - radius} r={radius} fill={diskFill} stroke={rim} strokeWidth="2.5" />
        <circle data-part="bottom-disk" cx={netX} cy={bottom + radius} r={radius} fill={diskFill} stroke={rim} strokeWidth="2.5" />
        <text x={netX - radius - 9} y={top - radius + 5} textAnchor="end" className="fill-amber-900 text-sm font-medium">Top disk</text>
        <text x={netX - radius - 9} y={bottom + radius + 5} textAnchor="end" className="fill-amber-900 text-sm font-medium">Bottom disk</text>
        <rect data-part="lateral-rectangle" x={left} y={top} width={width} height={height} fill={sideFill} stroke={heightInk} strokeWidth="2" />
        <path d={`M ${left} ${top} H ${right} M ${left} ${bottom} H ${right}`}
            fill="none" stroke={rim} strokeWidth="3" />
        <text x={netX} y="177" textAnchor="middle" className="fill-teal-900 text-sm font-semibold" data-evidence="rectangle-width">{widthLabel}</text>
        <path d={`M ${left + 11} ${widthArrowY} H ${right - 11} m -7 -4 l 7 4 -7 4 M ${left + 18} ${widthArrowY - 4} l -7 4 7 4`}
            fill="none" stroke={rim} strokeWidth="1.5" />
        <path d={`M ${bracket - 5} ${top} h 10 m -5 0 V ${bottom} m -5 0 h 10`}
            fill="none" stroke={heightInk} strokeWidth="1.5" />
        <text x={bracket + 8} y="187" className="fill-indigo-900 text-sm font-semibold">h = {data.height} cm</text>
    </svg>;
}
