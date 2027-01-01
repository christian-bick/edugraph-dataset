import type {ExactTriangleSide, RightTriangleRatioProblem} from '../../../types/right-triangle-ratio-problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

type Props = {data: RightTriangleRatioProblem; answer: boolean};

const names = {sine: 'sin', cosine: 'cos', tangent: 'tan'} as const;
const pairs = {sine: ['opposite', 'hypotenuse'], cosine: ['adjacent', 'hypotenuse'], tangent: ['opposite', 'adjacent']} as const;
const sides = {adjacent: 'AB', opposite: 'BC', hypotenuse: 'AC'} as const;
const sideValue = ({coefficient, radicand}: ExactTriangleSide) => coefficient * Math.sqrt(radicand);
const sideText = ({coefficient, radicand}: ExactTriangleSide) => radicand === 1 ? String(coefficient)
    : `${coefficient === 1 ? '' : coefficient}√${radicand}`;
const radians = {30: 'π/6', 45: 'π/4', 60: 'π/3'} as const;

export function LabeledTriangle({data, lengths = false, pairMember, label = 'θ', sideLabels}: {
    data: RightTriangleRatioProblem; lengths?: boolean; pairMember?: 'original' | 'image'; label?: string;
    sideLabels?: Readonly<Record<keyof typeof sides, string>>;
}) {
    const horizontal = sideValue(data.adjacent), vertical = sideValue(data.opposite);
    const zoom = Math.min(196 / horizontal, 130 / vertical) / (pairMember === 'original' ? data.similarityScale : 1);
    const width = horizontal * zoom, height = vertical * zoom;
    // Keep the numeric annotations out of the cramped base and slope of a steep measurement diagram.
    const narrowMeasurement = sideLabels !== undefined && width < 82;
    const angleCallout = narrowMeasurement && label !== 'θ';
    const hypotenuseCallout = narrowMeasurement && sideLabels?.hypotenuse !== sides.hypotenuse;
    const left = angleCallout ? 98 : hypotenuseCallout ? 62 : 31;
    const bottom = 158, right = left + width, top = bottom - height;
    const suffix = pairMember === 'image' ? '′' : '';
    const show = (name: keyof typeof sides) => sideLabels ? sideLabels[name] : lengths ? sideText(data[name]) : sides[name];
    const corner = Math.min(10, (right-left)/4, (bottom-top)/4);
    const adjacent = show('adjacent');
    const labelDrop = narrowMeasurement && adjacent.length > 7 ? 31 : 19;
    const angle = Math.atan2(height, width);
    const arcRadius = 16;
    return <svg viewBox={sideLabels ? '0 0 338 194' : '0 0 270 194'} className="w-[330px] max-w-full" role="img" aria-label="Labeled right triangle">
        <path data-triangle={pairMember} d={`M ${left} ${bottom} L ${right} ${bottom} L ${right} ${top} Z`} fill="#eff6ff" stroke="#1e40af" strokeWidth="2" />
        <path d={`M ${right - corner} ${bottom} v ${-corner} h ${corner}`} fill="none" stroke="#334155" strokeWidth="1.5" />
        <text x={left - 8} y={bottom + 14} textAnchor="end" fontSize="13">A{suffix}</text>
        <text x={right + 5} y={bottom + 14} fontSize="13">B{suffix}</text>
        <text x={right + 4} y={top - 8} fontSize="13">C{suffix}</text>
        {!pairMember && <><text x={(left + right) / 2} y={bottom + labelDrop} textAnchor="middle" fontSize="13">{adjacent}</text>
        <text x={right + 10} y={(top + bottom) / 2} fontSize="13">{show('opposite')}</text>
        <text x={(left + right) / 2 - (hypotenuseCallout ? 12 : 7)} y={(top + bottom) / 2 - (hypotenuseCallout ? 4 : 10)}
            textAnchor={hypotenuseCallout ? 'end' : 'middle'} fontSize="13">{show('hypotenuse')}</text>
        {angleCallout ? <>
            <path d={`M ${left + arcRadius} ${bottom} A ${arcRadius} ${arcRadius} 0 0 0 ${left + arcRadius * Math.cos(angle)} ${bottom - arcRadius * Math.sin(angle)}`}
                fill="none" stroke="#9a3412" strokeWidth="1.5" />
            <text x={left - 10} y={bottom - 3} textAnchor="end" fill="#9a3412" fontSize="13">∠A = {label}</text>
        </> : <text x={left + 26} y={bottom - 6} fontSize="13">{label}</text>}</>}
    </svg>;
}

export function RightTriangleRatioDefinitionTask({data, answer}: Props) {
    const [numerator, denominator] = pairs[data.ratio];
    return <ExerciseCard title={`Define ${data.ratio} for the marked angle`}>
        <p>Angle B is a right angle, and θ is at A. Define {names[data.ratio]}(θ) using the side lengths.</p>
        <LabeledTriangle data={data} />
        {answer && <WorkedAnswer>
            <p>The side opposite θ is BC. The adjacent leg is AB and the hypotenuse is AC.</p>
            <p>{names[data.ratio]}(θ) is the {numerator} length divided by the {denominator} length.
                Here {names[data.ratio]}(θ) = {sides[numerator]}/{sides[denominator]}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function RightTriangleRatioExplanationTask({data, answer, complement}: Props & {complement: boolean}) {
    const [numerator, denominator] = pairs[data.ratio];
    return <ExerciseCard title={complement ? 'Explain the complementary-angle identity' : 'Explain why the ratio depends only on the angle'}>
        {complement ? <>
            <p>Angle B is a right angle. Let θ be angle A and φ be angle C. Use the labeled sides to show how sin θ and
                cos φ are related.</p>
            <LabeledTriangle data={data} />
            {answer && <WorkedAnswer><p>The acute angles sum to 90°, so φ = 90° − θ. Side BC is opposite θ and
                adjacent to φ. Both ratios use AC as the hypotenuse, so sin θ = BC/AC = cos φ.</p></WorkedAnswer>}
        </> : <>
            <p>Angles A and A′ both measure θ. The triangles are drawn to the same scale.
                Use their corresponding sides to explain why the {data.ratio} ratio is the same for any right triangles with that angle.</p>
            <div className="grid grid-cols-2 gap-3">{(['original', 'image'] as const).map(member => {
                const factor = member === 'image' ? data.similarityScale : 1;
                const suffix = member === 'image' ? '′' : '';
                return <figure key={member}><LabeledTriangle data={data} pairMember={member} />
                    <figcaption className="text-center text-sm">{(['adjacent', 'opposite', 'hypotenuse'] as const).map(side =>
                        [...sides[side]].map(vertex => vertex + suffix).join('') + ' = ' +
                        sideText({...data[side], coefficient: factor * data[side].coefficient})).join(' · ')}</figcaption>
                </figure>;
            })}</div>
            {answer && <WorkedAnswer>
                <p>They share θ and have equal right angles, so they are similar by AA. Here the common side scale is
                    {' '}k = {data.similarityScale}. In any two such triangles all corresponding lengths have the same scale factor k.</p>
                <p>Both the {numerator} and {denominator} lengths acquire factor k.
                    The new ratio (k · {sides[numerator]})/(k · {sides[denominator]}) equals {sides[numerator]}/{sides[denominator]}.
                    The ratio is determined by θ.</p>
            </WorkedAnswer>}
        </>}
    </ExerciseCard>;
}

export function ComplementaryAngleCalculationTask({data, answer}: Props) {
    const {angle, given} = data.complementary;
    const counterpart = given === 'sine' ? 'cos' : 'sin';
    const original = names[given];
    return <ExerciseCard title="Use a complementary angle">
        <p>Rewrite {original}({angle}°) as a {given === 'sine' ? 'cosine' : 'sine'} of an acute angle.</p>
        {answer && <WorkedAnswer><p>The complement is 90° − {angle}° = {90 - angle}°.
            Thus {original}({angle}°) = {counterpart}({90 - angle}°).</p></WorkedAnswer>}
    </ExerciseCard>;
}

const settings = {
    'inclined-walkway': {description: 'An inclined walkway', unit: 'meters'},
    'roof-strut': {description: 'A straight roof strut', unit: 'feet'},
    'sloped-trail': {description: 'A straight trail segment', unit: 'meters'}
} as const;

export function AppliedRightTriangleSolveTask({data, answer}: Props) {
    const {description, unit} = settings[data.scenario];
    const horizontal = sideValue(data.adjacent), vertical = sideValue(data.opposite);
    const hypotenuse = sideValue(data.hypotenuse);
    const [num, den] = pairs[data.ratio];
    return <ExerciseCard title="Find the sloped length and angle">
        <p>{description} rises {vertical} {unit} while extending {horizontal} {unit} horizontally.
            Find its length and its angle of elevation θ. Use {data.ratio} to find the angle to the nearest degree.</p>
        {answer && <WorkedAnswer>
            <LabeledTriangle data={data} lengths />
            <p>The horizontal run and vertical rise are perpendicular. The sloped length is
                √({horizontal}² + {vertical}²) = {hypotenuse} {unit}.</p>
            <p>{names[data.ratio]}(θ) = {sideValue(data[num])}/{sideValue(data[den])}.
                So θ = {names[data.ratio]}⁻¹({sideValue(data[num])}/{sideValue(data[den])}) ≈ {Math.round(data.angleDegrees)}°.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function SpecialTriangleValueDerivationTask({data, answer}: Props) {
    const angle = radians[data.specialAngle];
    const [numerator, denominator] = pairs[data.ratio];
    return <ExerciseCard title="Derive the exact trigonometric value">
        <p>Use the triangle’s side relationships to derive the exact value of {names[data.ratio]}({angle}).
            Do not use a calculator approximation.</p>
        <LabeledTriangle data={data} label={angle} />
        {answer && <WorkedAnswer>
            <p>{data.specialAngle === 45
                ? 'A 45°–45°–90° triangle has equal legs. With each leg s, Pythagoras gives the hypotenuse s√2.'
                : 'Bisect an equilateral triangle of side 2s with a perpendicular altitude. Each half has hypotenuse 2s, short leg s and longer leg s√3.'}</p>
            <LabeledTriangle data={data} lengths label={angle} />
            <p>{names[data.ratio]}({angle}) = {sides[numerator]}/{sides[denominator]} =
                {' '}{sideText(data[numerator])}/({sideText(data[denominator])}).</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
