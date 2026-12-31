import type {SolidAssemblyGeometry} from '../../../types/mixed-solid-assembly.ts';

const outline = '#334155';
const baseColor = '#bfdbfe';
const attachedColor = '#fde68a';
const seamColor = '#047857';

/** Use one vertical scale for both components and draw their common footprint once. */
export function MixedSolidAssemblyFigure({geometry, markContacts}: {geometry: SolidAssemblyGeometry; markContacts: boolean}) {
    const square = geometry.shape === 'prism-pyramid' || geometry.shape === 'prism-cylinder';
    const caps = geometry.shape === 'cylinder-caps';
    const span = square ? geometry.side : 2 * geometry.radius;
    const topHeight = caps ? geometry.radius : geometry.topHeight;
    const totalHeight = geometry.baseHeight + topHeight + (caps ? geometry.radius : 0);
    const scale = Math.min(140 / span, 148 / totalHeight);
    const x = 130;
    const y = 177 - (caps ? geometry.radius * scale : 0);
    const baseTop = y - geometry.baseHeight * scale;
    const crownTop = baseTop - topHeight * scale;
    const yDepth = 0.24 * span * scale;
    const half = span * scale / 2;
    const frontLeft = x - half * .8;
    const frontRight = x + half * .59;
    const backLeft = x - half * .59;
    const backRight = x + half * .8;
    const roofCorners = `${frontLeft},${baseTop + yDepth / 2} ${frontRight},${baseTop + yDepth / 2} ${backRight},${baseTop - yDepth / 2} ${backLeft},${baseTop - yDepth / 2}`;

    function cylinder(radius: number, bottom: number, top: number, fill: string) {
        const r = radius * scale, depth = r * .27;
        return <g stroke={outline} strokeWidth="1.7">
            <path d={`M ${x - r} ${top} V ${bottom} A ${r} ${depth} 0 0 0 ${x + r} ${bottom} V ${top} Z`} fill={fill} />
            <ellipse cx={x} cy={top} rx={r} ry={depth} fill={fill} />
        </g>;
    }

    const circularRadius = 'radius' in geometry ? geometry.radius * scale : 0;
    const circleDepth = circularRadius * .27;
    return (
        <svg viewBox="0 0 260 195" role="img" aria-label="Joined three-dimensional solid" className="mx-auto h-56 max-w-full">
            {caps && <path d={`M ${x - half} ${y} A ${half} ${half} 0 0 0 ${x + half} ${y} Z`}
                fill={attachedColor} stroke={outline} strokeWidth="1.7" />}
            {square ? <g stroke={outline} strokeWidth="1.7" strokeLinejoin="round">
                <polygon points={`${frontLeft},${baseTop + yDepth / 2} ${frontRight},${baseTop + yDepth / 2} ${frontRight},${y + yDepth / 2} ${frontLeft},${y + yDepth / 2}`} fill={baseColor} />
                <polygon points={`${frontRight},${baseTop + yDepth / 2} ${backRight},${baseTop - yDepth / 2} ${backRight},${y - yDepth / 2} ${frontRight},${y + yDepth / 2}`} fill="#93c5fd" />
                <polygon points={roofCorners} fill="#dbeafe" />
            </g> : cylinder(geometry.radius, y, baseTop, baseColor)}
            {geometry.shape === 'prism-pyramid' && <g stroke={outline} strokeWidth="1.7" strokeLinejoin="round">
                <polygon points={`${frontLeft},${baseTop + yDepth / 2} ${frontRight},${baseTop + yDepth / 2} ${x},${crownTop}`} fill={attachedColor} />
                <polygon points={`${frontRight},${baseTop + yDepth / 2} ${backRight},${baseTop - yDepth / 2} ${x},${crownTop}`} fill="#fcd34d" />
            </g>}
            {geometry.shape === 'prism-cylinder' && cylinder(geometry.radius, baseTop, crownTop, attachedColor)}
            {geometry.shape === 'cylinder-cone' && <path d={`M ${x - half} ${baseTop} L ${x} ${crownTop} L ${x + half} ${baseTop} A ${half} ${circleDepth} 0 0 1 ${x - half} ${baseTop} Z`}
                fill={attachedColor} stroke={outline} strokeWidth="1.7" />}
            {caps && <path d={`M ${x - half} ${baseTop} A ${half} ${half} 0 0 1 ${x + half} ${baseTop} A ${half} ${circleDepth} 0 0 1 ${x - half} ${baseTop} Z`}
                fill={attachedColor} stroke={outline} strokeWidth="1.7" />}
            {markContacts && <g data-role="covered-contact" fill="none" stroke={seamColor} strokeWidth="2.6" strokeDasharray="5 4">
                {geometry.shape === 'prism-pyramid' ? <polygon points={roofCorners} />
                    : <ellipse cx={x} cy={baseTop} rx={circularRadius} ry={circleDepth} />}
                {caps && <ellipse cx={x} cy={y} rx={circularRadius} ry={circleDepth} />}
            </g>}
        </svg>
    );
}
