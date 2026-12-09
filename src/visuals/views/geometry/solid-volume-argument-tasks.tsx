import type {CirclePerimeterRefinementProblem, RevolutionProblem, SolidVolumeArgumentProblem} from '../../../types/solid-volume-argument-problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {PrismDissectionFigure, VolumeSectionsFigure} from './solid-volume-figures.tsx';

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

function FormulaDerivation({data, answer}: {data: SolidVolumeArgumentProblem; answer: boolean}) {
    if (data.solid === 'pyramid') return <ExerciseCard title="Derive the pyramid volume formula">
        <p>A triangular prism of base area B = {data.baseArea} cm² and perpendicular height h = {data.height} cm
            is cut along faces ABC′ and AB′C′ into the three tetrahedra shown.</p>
        <PrismDissectionFigure />
        <p>Show that the pieces have equal volumes. Use their sum to derive the triangular pyramid formula,
            then explain why it applies to any polygonal base.</p>
        {answer && <WorkedAnswer>
            <p>Pieces 1 and 2 share face ABC′. In parallelogram BCC′B′, diagonals CB′ and BC′ have the same midpoint.
                The opposite vertices C and B′ are therefore equally far from the plane of ABC′.</p>
            <p>Pieces 2 and 3 share face AB′C′. The midpoint of BA′ also lies on AB′ in parallelogram ABB′A′.
                Hence B and A′ are equally far from that shared face.</p>
            <p>Stand each pair on its shared base. At any fraction of the common height, the section lengths shrink by
                the same factor and the areas by its square. Cavalieri’s principle gives equal volumes for each pair.</p>
            <p>The three equal volumes add to the prism volume Bh. Each triangular pyramid has V = Bh/3.
                Triangulate a polygonal base and join each triangle to the apex. All pieces have height h.
                Adding their volumes adds their base areas, giving V = Bh/3 for the whole pyramid.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
    const cylinder = data.solid === 'cylinder';
    return <ExerciseCard title={`Derive the ${data.solid} volume formula`}>
        <p>The {data.oblique ? 'oblique ' : ''}{data.solid} has circular base radius r = {data.radius} cm
            and perpendicular height h = {data.height} cm. The {cylinder ? 'square prism' : 'square pyramid'} beside it
            has the same base area B and perpendicular height. Its known volume is {cylinder ? 'Bh' : 'Bh/3'}.</p>
        <VolumeSectionsFigure data={data} />
        <p>Compare the parallel sections at an arbitrary height z. Use their areas and the known volume
            to derive a formula for the {data.solid} in terms of r and h.</p>
        {answer && <WorkedAnswer>
            {cylinder ? <p>Every cylinder section is a translated copy of its circular base, even when the axis slants.
                Each prism section is a translated copy of its square base. Both areas are B at every height z.</p>
                : <p>A section z above either base is h − z from the apex. Similarity with the base multiplies lengths
                    by (h − z)/h, so both section areas are B(1 − z/h)².</p>}
            <p>Equal heights and equal areas at every level give equal volumes by Cavalieri’s principle.
                Transfer V = {cylinder ? 'Bh' : 'Bh/3'} from the {cylinder ? 'prism' : 'pyramid'}.
                Substituting B = πr² gives V = {cylinder ? 'πr²h' : 'πr²h/3'}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

function CavalieriComparison({data, answer}: {data: SolidVolumeArgumentProblem; answer: boolean}) {
    if (data.solid === 'sphere') return <ExerciseCard title="Justify the sphere volume by sections">
        <p>A hemisphere of radius r = {data.radius} cm rests on its flat base. The other body is a cylinder of radius
            and height r with a cone of the same radius and height removed. The cone’s tip is at the base center.</p>
        <VolumeSectionsFigure data={data} />
        <p>Find the disk and ring areas at any height z. Use Cavalieri’s principle and the known cylinder and cone
            volumes to justify the volume of a whole sphere.</p>
        {answer && <WorkedAnswer>
            <p>A radius of the hemisphere, the vertical height z and the section radius form a right triangle.
                The disk area is π(r² − z²). The removed cone’s radius at z is z by similarity, so the ring
                has area πr² − πz². The areas agree at every height from 0 to r.</p>
            <p>By Cavalieri’s principle the hemisphere has the comparison volume πr³ − πr³/3 = 2πr³/3.
                Doubling gives V = 4πr³/3 for the sphere.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
    const tapered = data.solid === 'cone' || data.solid === 'pyramid';
    const formula = tapered ? 'Bh/3' : 'Bh';
    return <ExerciseCard title={`Compare a right and an oblique ${data.solid}`}>
        <p>The right {data.solid} has base area B, perpendicular height h = {data.height} cm and known volume
            {' '}{formula}. The oblique {data.solid} has an identical base.
            Its {tapered ? 'apex' : 'top face'} is shifted sideways at the same height.
            {data.solid === 'cone' || data.solid === 'cylinder' ? ` Both base radii are ${data.radius} cm.`
                : ` Each base has area ${data.baseArea} cm².`}</p>
        <VolumeSectionsFigure data={data} />
        <p>Does that sideways shift change the volume? Describe how the two sections at height z differ in
            position and compare their areas. Justify a formula for the oblique solid at any perpendicular height h.</p>
        {answer && <WorkedAnswer>
            {tapered ? <p>At height z the sections in both solids have length scale (h − z)/h from their bases.
                Moving the apex sideways translates the section at that height and leaves its size unchanged.
                Both section areas are B(1 − z/h)².</p>
                : <p>Each section is a copy of the base. In the oblique solid it is shifted sideways along the
                    slant. Its area is still B, just as in the right solid.</p>}
            <p>The sections match in area at every height, and the perpendicular heights agree.
                Cavalieri’s principle therefore gives the oblique {data.solid} the same volume V = {formula}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function SolidVolumeTask({data, answer}: {data: SolidVolumeArgumentProblem; answer: boolean}) {
    return data.style === 'derive' ? <FormulaDerivation data={data} answer={answer} />
        : <CavalieriComparison data={data} answer={answer} />;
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
