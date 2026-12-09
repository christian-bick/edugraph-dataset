import type {CirclePerimeterRefinementProblem, RevolutionProblem, SolidVolumeArgumentProblem} from '../../../types/solid-volume-argument-problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

export function CirclePerimeterTask({data, answer}: {data: CirclePerimeterRefinementProblem; answer: boolean}) {
    const [small, large] = data.radii;
    const sides = data.sides[1]!;
    return <ExerciseCard title="Derive the circumference formula">
        <p>Two circles with radii {small} cm and {large} cm contain regular inscribed polygons with the same number
            of sides. Double the side count at each refinement.</p>
        <svg viewBox="0 0 530 155" className="w-full" role="img" aria-label="Similar polygons inscribed in their corresponding circles">
            {data.radii.map((radius, i) => {
                const cx = i === 0 ? 146 : 390, cy = 67, r = radius * 55 / large;
                const vertices = Array.from({length: sides}, (_, j) => {
                    const angle = 2 * Math.PI * j / sides;
                    return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
                });
                return <g key={radius}>
                    <circle cx={cx} cy={cy} r={r} fill="none" stroke="#64748b" strokeWidth="1.5" />
                    <polygon points={vertices.join(' ')} fill="#dbeafe" stroke="#1e40af" strokeWidth="2" />
                    <text x={cx} y="145" fontSize="13" textAnchor="middle">r = {radius} cm</text>
                </g>;
            })}
        </svg>
        <table className="w-full text-center tabular-nums">
            <thead><tr><th>Sides</th><th>Perimeter, first circle (cm)</th><th>Perimeter, second circle (cm)</th></tr></thead>
            <tbody>{data.perimeterRows.map(row => <tr key={row.sides}>
                <th>{row.sides}</th><td>{row.perimeters[0].toFixed(3)}</td><td>{row.perimeters[1].toFixed(3)}</td>
            </tr>)}</tbody>
        </table>
        <p>Explain why the perimeter-to-diameter ratio is the same for the two polygons at each refinement.
            Then use the limiting perimeters to derive a formula for the circumference of any circle.</p>
        {answer && <WorkedAnswer>
            <p>A dilation with scale factor {large}/{small} takes the first circle and polygon to the second ones.
                It multiplies perimeter and diameter by the same factor. The ratio P/d is therefore unchanged.</p>
            <p>Doubling the side count shortens the chords and their intervening arcs. The inscribed perimeters
                approach the circumferences, so both circles have the same C/d. The scaling argument applies to
                any pair of circles. Naming the ratio π gives C = πd = 2πr.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const descriptions = {
    prism: 'Compare this prism with a rectangular prism of the same height and base area. A plane parallel to the base cuts each prism at height z.',
    cylinder: 'Compare this cylinder with a prism of the same perpendicular height h and base area B. Slice both by a plane at distance z from the base.',
    pyramid: 'Compare this pyramid with a triangular pyramid of the same height h and base area B. Slice at the same perpendicular distance z from each base.',
    cone: 'Compare this cone with a pyramid of the same perpendicular height h and base area B. Slice at the same perpendicular distance z from each base.',
    sphere: 'Compare the upper hemisphere with a cylinder of radius r and height r with a cone of radius r and height r removed. The removed cone has its apex in the cylinder’s base plane. Its radius is z at height z.'
};

function VolumeExplanation({data}: {data: SolidVolumeArgumentProblem}) {
    switch (data.solid) {
        case 'prism':
            return <p>Every parallel section has the same area B because it is a translation of the base.
                Both prisms have height h, so Cavalieri’s principle gives the same volume Bh.</p>;
        case 'cylinder':
            return <p>Every section parallel to the base is a translated copy of the base, even for an oblique axis.
                The prism’s sections also have constant area B. Equal height and equal areas at every z give
                equal volumes by Cavalieri’s principle. The cylinder’s volume is Bh = πr²h.</p>;
        case 'pyramid':
            if (data.style === 'derive') return <>
                <p>The triangular prism splits into tetrahedra ABC C′, ABB′C′ and AA′B′C′.
                    The first two share face ABC′. Their opposite vertices C and B′ have equal perpendicular
                    distances from that plane because the midpoint of CB′ lies on diagonal BC′.</p>
                <p>The last two share face AB′C′. The midpoint of the opposite vertices B and A′ lies on AB′,
                    making their perpendicular distances equal. Each pair has the same base area and height.
                    At every common height, scaling parallel sections by the same similarity ratio gives equal
                    section areas. Cavalieri’s principle makes the volumes equal.</p>
                <p>The three equal volumes add to Bh, so each volume is Bh/3. Triangulate a polygonal base
                    and add the pyramids with the same perpendicular height h to obtain Bh/3 for the full pyramid.</p>
            </>;
            return <p>The sections of both pyramids at height z are similar to their bases with length factor
                1 − z/h. Both areas are B(1 − z/h)². Cavalieri’s principle transfers the triangular pyramid volume
                Bh/3 to this pyramid.</p>;
        case 'cone':
            return <p>At height z each section is similar to its base with length scale 1 − z/h.
                Its area is B(1 − z/h)² in both solids. Cavalieri’s principle gives the pyramid’s volume Bh/3 for
                the cone also. For the circular base, B = πr², giving πr²h/3.</p>;
        case 'sphere':
            return <>
                <p>The hemisphere’s section has radius √(r² − z²), so its area is π(r² − z²).
                    The cylinder has section area πr² and the removed cone has section area πz².
                    Their difference is the same at each z between 0 and r.</p>
                <p>By Cavalieri’s principle, the hemisphere has volume πr³ − πr³/3 = 2πr³/3.
                    The other hemisphere has the same volume, giving 4πr³/3 for the full sphere.</p>
            </>;
    }
}

export function SolidVolumeTask({data, answer}: {data: SolidVolumeArgumentProblem; answer: boolean}) {
    const {solid, style, radius, height, baseArea, oblique} = data;
    const decomposition = solid === 'pyramid' && style === 'derive';
    return <ExerciseCard title={`Justify a ${solid} volume formula`}>
        {decomposition
            ? <p>A triangular prism has bases ABC and A′B′C′, with corresponding vertical edges AA′, BB′ and CC′.
                Its base area is B and its perpendicular height is h. It is cut into the three tetrahedra ABC C′,
                ABB′C′ and AA′B′C′ along faces ABC′ and AB′C′.</p>
            : <p>{descriptions[solid]}</p>}
        {solid === 'sphere' ? <p>Use r = {radius} cm as an example and justify the relationship for any radius.</p>
            : <p>The perpendicular height in the example is h = {height} cm.
                {solid === 'cone' || solid === 'cylinder' ? ` The circular base radius is ${radius} cm.`
                    : ` The base area is ${baseArea} cm².`}
                {oblique && ' The axis of the cylinder slants.'} Use symbols to give the general argument.</p>}
        <p>{decomposition
            ? 'Explain why the tetrahedra have equal volumes. Derive the triangular pyramid formula and extend it to any polygonal base.'
            : 'Explain why the two solids have the same section area at any common height. Use that comparison to justify the formula.'}</p>
        {answer && <WorkedAnswer><VolumeExplanation data={data} /></WorkedAnswer>}
    </ExerciseCard>;
}

export function SolidRevolutionTask({data, answer}: {data: RevolutionProblem; answer: boolean}) {
    const {profile, radius, height, gap} = data;
    const axisX = 155, baseY = 152, scale = Math.min(115 / height, 196 / (radius + gap));
    const x = axisX + gap * scale, top = baseY - height * scale, far = x + radius * scale;
    const rectangle = profile === 'rectangle-edge' || profile === 'rectangle-offset';
    const name = rectangle ? 'rectangle' : profile === 'right-triangle' ? 'right triangle' : 'half-disk';
    const descriptions = {
        'rectangle-edge': 'A cylinder forms. Every horizontal slice is a disk because the rectangle touches the axis.',
        'rectangle-offset': `A hollow cylinder forms. Each horizontal slice is a washer with inner radius ${gap} and outer radius ${gap + radius}.`,
        'right-triangle': 'A cone forms. The rotating horizontal segments make disks that decrease linearly in radius toward the apex.',
        semicircle: 'A sphere forms. Every horizontal segment rotates to a disk whose radius is the half-chord at that height.'
    };
    return <ExerciseCard title="Identify the solid of revolution">
        <p>Rotate the filled {name} once around the dashed vertical axis in its plane.
            {rectangle && ` The width is ${radius} and the separation between the near edge and the axis is ${gap}.`}</p>
        <svg viewBox="0 0 470 190" className="w-full" role="img" aria-label={`A filled ${name} beside its vertical axis of rotation`}>
            <line x1={axisX} x2={axisX} y1="13" y2="171" stroke="#334155" strokeWidth="2" strokeDasharray="5 4" />
            <text x={axisX - 10} y="21" textAnchor="end" fontSize="13">Rotation axis</text>
            {rectangle ? <rect x={x} y={top} width={far - x} height={baseY - top}
                fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="2" />
                : profile === 'right-triangle'
                    ? <polygon points={`${x},${top} ${x},${baseY} ${far},${baseY}`} fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="2" />
                    : <path d={`M ${axisX} ${top} A ${radius * scale} ${radius * scale} 0 0 1 ${axisX} ${baseY} Z`}
                        fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="2" />}
        </svg>
        <p>What solid is swept out? Use the distance to the axis to explain your answer.
            {rectangle && ' How would the result change if the axis were shifted to the other stated position (against the edge or separated from it)?'}</p>
        {answer && <WorkedAnswer>
            <p>{descriptions[profile]}</p>
            {rectangle && <p>{gap === 0 ? 'Moving the axis away from the rectangle leaves a hole along the axis.'
                : 'Moving the axis to the near edge fills the hole and produces an ordinary cylinder.'}</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
