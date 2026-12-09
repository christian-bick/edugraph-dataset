import type {SolidVolumeArgumentProblem} from '../../../types/solid-volume-argument-problems.ts';

type Body = 'prism' | 'pyramid' | 'cylinder' | 'cone' | 'hemisphere' | 'cylinder-minus-cone';
const names: Record<Body, string> = {
    prism: 'square prism', pyramid: 'square pyramid', cylinder: 'cylinder', cone: 'cone',
    hemisphere: 'hemisphere', 'cylinder-minus-cone': 'cylinder minus cone'
};

/** Side elevations locate the cutting plane. The second row shows its actual face-on sections. */
export function VolumeSectionsFigure({data}: {data: SolidVolumeArgumentProblem}) {
    const {comparison, height, baseArea, radius, oblique} = data;
    if (!comparison) throw new Error('A section comparison needs two bodies.');
    const subject: Body = data.solid === 'sphere' ? 'hemisphere' : data.solid;
    const fraction = comparison.sliceHeight / height;
    const squareHalf = Math.sqrt(baseArea) / 2;
    const radiusOfCircle = Math.sqrt(baseArea / Math.PI);
    const unit = Math.min(87 / height, 57 / Math.max(squareHalf, radiusOfCircle));
    const faceUnit = 31 / Math.max(squareHalf, radiusOfCircle);
    const bottom = 117, top = bottom - height * unit, cut = bottom - comparison.sliceHeight * unit;
    const faceY = 189;
    const hollow = 'cylinder-minus-cone';
    const colors = {body: '#e2e8f0', edge: '#334155', cut: '#9a3412', section: '#ffedd5'};
    return <svg viewBox="0 0 640 239" className="w-full" role="img"
        aria-label="Side elevations and face-on sections of the two solids at the same height">
        <text x="8" y="46" fontSize="13">Side view</text>
        <text x="8" y={cut - 5} fontSize="13" fill={colors.cut}>z</text>
        <line x1="20" x2="592" y1={cut} y2={cut} stroke={colors.cut} strokeDasharray="4 5"/>
        <text x="8" y={faceY - 5} fontSize="13">Section</text>
        <text x="8" y={faceY + 13} fontSize="13">from above</text>
        {([subject, comparison.reference] as const).map((body, i) => {
            const cx = i === 0 ? 205 : 480;
            const square = body === 'prism' || body === 'pyramid';
            const tapered = body === 'pyramid' || body === 'cone';
            const half = square ? squareHalf : radiusOfCircle;
            const shift = oblique && i === 0 ? half * 0.75 * unit : 0;
            const topHalf = tapered ? 0 : half * unit;
            const baseHalf = half * unit;
            const sectionHalf = body === 'hemisphere' ? Math.sqrt(radius ** 2 - comparison.sliceHeight ** 2)
                : tapered ? half * (1 - fraction) : half;
            const sectionX = cx + shift * fraction;
            const cutHalf = sectionHalf * unit, faceHalf = sectionHalf * faceUnit;
            const inner = half * fraction;
            const outline = body === 'hemisphere'
                ? `M ${cx-baseHalf} ${bottom} A ${baseHalf} ${baseHalf} 0 0 1 ${cx+baseHalf} ${bottom} Z`
                : `M ${cx-baseHalf} ${bottom} L ${cx+baseHalf} ${bottom} L ${cx+shift+topHalf} ${top}`
                    + (body === hollow ? ` L ${cx} ${bottom}` : '') + ` L ${cx+shift-topHalf} ${top} Z`;
            const name = i === 0 && oblique ? 'Oblique ' + names[body] : names[body];
            return <g key={i} data-body={body}>
                <text x={cx} y="17" textAnchor="middle" fontSize="14" fontWeight="600">{name}</text>
                <path d={outline} fill={colors.body} stroke={colors.edge} strokeWidth="2"/>
                {body === hollow ? <>
                    <line x1={cx-cutHalf} x2={cx-inner*unit} y1={cut} y2={cut} stroke={colors.cut} strokeWidth="3"/>
                    <line x1={cx+inner*unit} x2={cx+cutHalf} y1={cut} y2={cut} stroke={colors.cut} strokeWidth="3"/>
                </> : <line x1={sectionX-cutHalf} x2={sectionX+cutHalf} y1={cut} y2={cut} stroke={colors.cut} strokeWidth="3"/>}
                <g stroke={colors.cut} fill={colors.section} strokeWidth="2">
                    {square ? <rect x={cx-faceHalf} y={faceY-faceHalf} width={2*faceHalf} height={2*faceHalf}/>
                        : <circle cx={cx} cy={faceY} r={faceHalf}/>}
                    {body === hollow && <circle cx={cx} cy={faceY} r={inner*faceUnit} fill="white"/>}
                </g>
            </g>;
        })}
        <text x="320" y="143" textAnchor="middle" fontSize="13">Illustrated cut at z = {comparison.sliceHeight} cm above both bases</text>
    </svg>;
}

const prismVertices: Record<string, readonly [number, number]> = {
    A: [17, 124], B: [82, 124], C: [47, 96], 'A′': [17, 65], 'B′': [82, 65], 'C′': [47, 37]
};
const tetrahedra = [['A', 'B', 'C', 'C′'], ['A', 'B', 'B′', 'C′'], ['A', 'A′', 'B′', 'C′']] as const;
const pointList = (vertices: readonly string[]) => vertices.map(name => prismVertices[name]!.join(',')).join(' ');

export function PrismDissectionFigure() {
    return <svg viewBox="0 0 603 152" role="img" className="w-full"
        aria-label="The labeled triangular prism and the three tetrahedra in its dissection">
        {[null, ...tetrahedra].map((vertices, i) => <g key={i} transform={`translate(${12 + 150*i} 0)`}>
            <text x="62" y="15" fontSize="13" textAnchor="middle" fontWeight="600">{i ? 'Piece ' + i : 'Prism'}</text>
            {vertices ? <>
                <polygon points={pointList(vertices.slice(0, 3))} fill="#e0e7ff" stroke="#334155" strokeWidth="1.7"/>
                {vertices.slice(0, 3).map(name => <polyline key={name} points={pointList([name, vertices[3]])}
                    fill="none" stroke="#334155" strokeWidth="1.7"/>)}
            </> : <>
                <polygon points={pointList(['A', 'B', 'C'])} fill="#f1f5f9" stroke="#334155"/>
                <polygon points={pointList(['A′', 'B′', 'C′'])} fill="#f1f5f9" stroke="#334155"/>
                {['A','B','C'].map(name => <polyline key={name} points={pointList([name, name+'′'])} stroke="#334155"/>)}
                {[['A','B','C′'], ['A','B′','C′']].map(face => <polygon key={face.join('')} points={pointList(face)}
                    stroke="#9a3412" strokeDasharray="4 3" fill="#fdba74" fillOpacity=".14"/>)}
            </>}
            {(vertices ?? Object.keys(prismVertices)).map(name => {
                const [x,y] = prismVertices[name]!;
                return <text key={name} x={x + (name.startsWith('A') ? -13 : 4)} y={y + (name.includes('′') ? -4 : 12)}
                    fontSize="12" fill="#172554" paintOrder="stroke" stroke="white" strokeWidth="2.5">{name}</text>;
            })}
        </g>)}
    </svg>;
}
