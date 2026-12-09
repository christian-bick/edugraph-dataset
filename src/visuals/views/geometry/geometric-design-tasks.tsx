import type {BoxDimensions} from '../../../types/geometric-design-problems.ts';
import type {GeometricDesignProblem} from '../../../types/problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

type Props = {data: GeometricDesignProblem; answer: boolean; optimize?: boolean};

function PageDesign({data, answer}: {data: Extract<GeometricDesignProblem, {kind: 'page-grid'}>; answer: boolean}) {
    const [p, q] = data.ratio, [x, y] = data.widths;
    return <ExerciseCard title="Design a two-column page grid">
        <p>The usable page width is {data.total} mm including a {data.gutter} mm gutter.
            The left and right columns must have widths in the ratio {p}:{q}.</p>
        <p>Draw and label a feasible layout. Check both the ratio and the total width.</p>
        {answer && <WorkedAnswer>
            <div className="flex items-center text-center font-medium">
                <div className="rounded border border-indigo-800 bg-indigo-100 py-5" style={{flex: x}}>{x} mm</div>
                <div className="min-w-[34px]" style={{flex: data.gutter}}>{data.gutter}</div>
                <div className="rounded border border-indigo-800 bg-indigo-100 py-5" style={{flex: y}}>{y} mm</div>
            </div>
            <p>The available column width is {data.total} − {data.gutter} = {x+y} mm. Split it into {p+q} equal parts.
                Use {p} parts for the left column and {q} for the right.</p>
            <p>The widths {x} and {y} are in the required ratio. Including the gutter gives
                {' '}{x} + {data.gutter} + {y} = {data.total} mm.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

function YardDesign({data, answer}: {data: Extract<GeometricDesignProblem, {kind: 'rectangular-yard'}>; answer: boolean}) {
    const {perimeter, side, area, alternateSides: [a, b], alternateArea} = data;
    return <ExerciseCard title="Design the largest rectangular enclosure">
        <p>Use all {perimeter} m of fencing to enclose a rectangle. Its sides can be any positive lengths.</p>
        <p>A designer proposes a {a} m × {b} m rectangle. Check whether it meets the fencing requirement
            and whether it maximizes area. Draw an optimal rectangle, verify its dimensions and prove its area is largest.</p>
        {answer && <WorkedAnswer>
            <div className="mx-auto flex h-28 w-28 items-center justify-center rounded border-2 border-indigo-800 bg-indigo-100">
                {side} m × {side} m
            </div>
            <p>Let the sides be x and y. The perimeter gives x + y = {perimeter/2}.</p>
            <p>Since (x − y)² ≥ 0, we have (x + y)² ≥ 4xy. It follows that
                xy ≤ {perimeter/2}²/4 = {area} m², with equality at x = y = {side}.</p>
            <p>The proposed design uses 2({a} + {b}) = {perimeter} m of fencing, but its area is
                {' '}{a} × {b} = {alternateArea} m², below the bound.</p>
            <p>The square has positive sides, uses 4 × {side} = {perimeter} m and encloses {side} × {side} = {area} m².
                It satisfies the fencing requirement and attains the bound.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

function BoxSketch({dimensions}: {dimensions: BoxDimensions}) {
    const [l, w, h] = dimensions;
    return <svg viewBox="0 0 230 147" className="mx-auto w-56" role="img" aria-label="Dimensioned rectangular box">
        <path d="M 28 54 L 155 54 L 203 27 L 76 27 Z M 155 54 L 203 27 L 203 103 L 155 130 Z M 28 54 H 155 V 130 H 28 Z"
            fill="#dbeafe" stroke="#1e40af" strokeWidth="2" />
        <text x="85" y="142" textAnchor="middle" fontSize="13">{l} cm</text>
        <text x="177" y="18" textAnchor="middle" fontSize="13">{w} cm</text>
        <text x="67" y="98" textAnchor="middle" fontSize="13">{h} cm high</text>
    </svg>;
}

function BoxDesign({data, answer, optimize}: {
    data: Extract<GeometricDesignProblem, {kind: 'box'}>; answer: boolean; optimize: boolean;
}) {
    const {cases, exactVolume, maximumDimension} = data;
    const chosen = optimize ? cases[0]! : cases.at(-1)!;
    const [l, w, h] = chosen.dimensions;
    const proposed = cases.at(-1)!;
    return <ExerciseCard title={optimize ? 'Design a box that uses the least material' : 'Design a box that meets the constraints'}>
        <p>A closed rectangular box must hold exactly {exactVolume} cm³. Its dimensions are positive whole centimeters
            and each is at most {maximumDimension} cm. Name the dimensions in order from largest to smallest.</p>
        <p>{optimize ? `A designer proposes ${proposed.dimensions.join(' × ')} cm. Check its capacity and size limits, then decide whether it uses the least material. Draw a minimum-surface-area box and justify your choice over all feasible triples.`
            : 'Draw and dimension a box that works. Check all size and capacity constraints.'}</p>
        {answer && <WorkedAnswer>
            <BoxSketch dimensions={chosen.dimensions} />
            <p>All dimensions are whole centimeters between 1 and {maximumDimension}.
                The volume is {l} · {w} · {h} = {exactVolume} cm³.</p>
            {optimize && <>
                <p>The proposed sides are positive integers with 1 ≤ {proposed.dimensions.slice().reverse().join(' ≤ ')} ≤ {maximumDimension}.
                    Their product is {proposed.dimensions.join(' × ')} = {exactVolume} cm³, so the proposed box is feasible.</p>
                <p>For each possible length and width with 1 ≤ w ≤ l ≤ {maximumDimension}, compute h = {exactVolume}/(lw).
                    Retain whole-number heights with 1 ≤ h ≤ w. This lists each design up to the order of its dimensions.</p>
                <table className="w-full text-center"><thead><tr><th>Dimensions</th><th>Surface area in cm²</th></tr></thead>
                    <tbody>{cases.map(({dimensions, surface}) => <tr key={dimensions.join(',')}>
                        <td>{dimensions.join(' × ')}</td><td>{surface}</td>
                    </tr>)}</tbody></table>
                <p>The proposal uses {proposed.surface} cm². The drawn box uses
                    {' '}2({l} × {w} + {l} × {h} + {w} × {h}) = {chosen.surface} cm².
                    All feasible triples are listed, and none uses less. The proposed box meets the constraints but uses more material.</p>
            </>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function GeometricDesignTask({data, answer, optimize = false}: Props) {
    switch (data.kind) {
        case 'page-grid': return <PageDesign data={data} answer={answer} />;
        case 'rectangular-yard': return <YardDesign data={data} answer={answer} />;
        case 'box': return <BoxDesign data={data} answer={answer} optimize={optimize} />;
    }
}
