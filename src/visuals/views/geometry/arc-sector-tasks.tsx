import type {ArcSectorMeasuresProblem, ExactCircleQuantity} from '../../../types/arc-sector-problems.ts';
import type {AlgebraicScalar} from '../../../types/problems.ts';
import {isArcSectorMeasures} from '../../../types/problem-guards/arc-sector.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {exactNumericValue} from '../operations/numerical-power-expression-format.tsx';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

type Props = {data: ArcSectorMeasuresProblem; answer: boolean};
const value = (q: AlgebraicScalar) => q.numerator / q.denominator;
function exact(q: ExactCircleQuantity) {
    const {numerator: n, denominator: d} = q.coefficient;
    if (q.piPower === 0) return exactNumericValue(q.coefficient);
    if (q.piPower === -1) return d === 1 ? n + '/π' : n + '/(' + d + 'π)';
    return (n === 1 ? '' : n) + 'π' + (d === 1 ? '' : '/' + d);
}
const radianMeasure = (q: ExactCircleQuantity) => exact(q) + (q.piPower === 0 && q.coefficient.numerator === q.coefficient.denominator ? ' radian' : ' radians');
function validate(id: string, data: ArcSectorMeasuresProblem) {
    validateProblemData(id, data, ['radius','radians','arcLength','sectorArea','imageRadius']);
    if (!isArcSectorMeasures(data)) throw new ViewValidationError(id, 'The scaled radii, intercepted arcs, angle and sector area must agree exactly.');
}

/** Coordinates only project the exact angle and length ratio; all displayed measures come from the payload. */
function ArcDiagram({data, pair}: {data: ArcSectorMeasuresProblem; pair: boolean}) {
    const angle = value(data.radians.coefficient) * (data.radians.piPower === 1 ? Math.PI : 1);
    const cx = 108, cy = 88, initial = -Math.PI / 10;
    const a = value(data.radius), b = value(data.imageRadius), extent = pair ? Math.max(a,b) : a;
    const first = 74 * a/extent, image = 74 * b/extent;
    const point = (r: number, t: number) => [cx + r * Math.cos(t), cy - r * Math.sin(t)];
    const arc = (r: number) => 'M ' + point(r,initial).join(' ') + ' A ' + r + ' ' + r + ' 0 ' + (angle > Math.PI ? 1 : 0) + ' 0 ' + point(r,initial+angle).join(' ');
    const arcStyle = {fill: 'none', strokeWidth: 4, strokeLinecap: 'round'} as const;
    const rayR = pair ? Math.max(first,image) : first;
    return <svg viewBox="0 0 216 176" className="w-full max-w-[220px]" role="img"
        aria-label={pair ? 'Two concentric circles, shared rays and their intercepted arcs' : 'Sector bounded by two radii and their intercepted arc'}>
        {(pair ? [first,image] : [first]).map(r => <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="#94a3b8" strokeWidth="1.5"/>)}
        {!pair && <path d={arc(first) + ' L ' + cx + ' ' + cy + ' Z'} fill="#c7d2fe" data-role="sector-interior"/>}
        {[initial,initial+angle].map(t => {
            const [x,y] = point(rayR,t);
            return <line key={t} x1={cx} y1={cy} x2={x} y2={y} stroke="#334155" strokeWidth="2" data-role="bounding-radius"/>;
        })}
        <path d={arc(first)} {...arcStyle} stroke="#1d4ed8" data-role="intercepted-arc"/>
        {pair && <path d={arc(image)} {...arcStyle} stroke="#b45309" data-role="image-arc"/>}
        <circle cx={cx} cy={cy} r="3" fill="#0f172a"/>
    </svg>;
}

function ArcPair({data, bothLengths}: {data: ArcSectorMeasuresProblem; bothLengths: boolean}) {
    return <div className="flex flex-wrap items-center gap-4"><ArcDiagram data={data} pair/>
        <div className="space-y-2"><p><strong className="text-blue-800">Blue arc</strong><br/>
            Radius {exactNumericValue(data.radius)} {data.unit}, arc length {exact(data.arcLength)} {data.unit}.</p>
        <p><strong className="text-amber-800">Amber arc</strong><br/>
            Radius {exactNumericValue(data.imageRadius)} {data.unit}{bothLengths ? ', arc length ' + exact(data.imageArcLength) + ' ' + data.unit + '.' : '.'}</p></div>
    </div>;
}
export function ArcSimilarityExplanation({data, answer}: Props) {
    validate('arc-similarity-explanation', data);
    return <ExerciseCard title="Why does arc length scale with radius?">
        <ArcPair data={data} bothLengths={false}/>
        <p>The rays form the same central angle on both circles. Write a similarity argument that maps the blue arc to the amber arc.
            Find the scale factor and the amber arc length, then justify the proportionality for any radius at this fixed angle.</p>
        {answer && <WorkedAnswer>
            <p>Dilate about the common center by k = ({exactNumericValue(data.imageRadius)})/({exactNumericValue(data.radius)}) = {exactNumericValue(data.dilation)}.
                The rays stay fixed and the blue circle maps to the amber circle, taking its intercepted arc to the amber arc.</p>
            <p>The dilation scales every chord by k. Taking finer inscribed chord paths shows that it scales the arc length by k as well.
                The amber arc is ({exactNumericValue(data.dilation)})({exact(data.arcLength)} {data.unit}) = {exact(data.imageArcLength)} {data.unit}.</p>
            <p>For any such dilation, r′ = kr and s′ = ks. Hence s′/r′ = (ks)/(kr) = s/r. The ratio is constant for this angle,
                so arc length is proportional to radius.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export function RadianDefinition({data, answer}: Props) {
    validate('radian-definition', data);
    return <ExerciseCard title="Define the radian measure of an angle">
        <ArcPair data={data} bothLengths/>
        <p>These arcs subtend the same central angle. Use their lengths and radii to define its radian measure in words.
            Give the value, explain why the definition works at any radius, and describe an angle of one radian.</p>
        {answer && <WorkedAnswer>
            <p>Measure the intercepted arc length s and radius r in the same unit. The angle in radians is the number of radius-lengths along its arc, θ = s/r.</p>
            <p>Blue gives ({exact(data.arcLength)} {data.unit})/({exactNumericValue(data.radius)} {data.unit}).
                Amber gives ({exact(data.imageArcLength)} {data.unit})/({exactNumericValue(data.imageRadius)} {data.unit}).
                Both equal <strong>{radianMeasure(data.radians)}</strong>.</p>
            <p>The length units cancel. A change of radius multiplies both lengths by the same positive factor, leaving their quotient unchanged.
                When the arc length equals the radius, s/r = 1. This angle measures one radian.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export function SectorAreaDerivation({data, answer}: Props) {
    validate('sector-area-derivation', data);
    return <ExerciseCard title="Derive the area of a circular sector">
        <div className="flex flex-wrap items-center gap-4"><ArcDiagram data={data} pair={false}/>
            <p>The shaded sector has radius r = {exactNumericValue(data.radius)} {data.unit}<br/>
                and central angle θ = {radianMeasure(data.radians)}.</p></div>
        <p>Use the sector’s share of a full turn and the area of the disk to derive a formula for any sector with this radius and radian angle θ.
            Apply the formula to the shaded sector.</p>
        {answer && <WorkedAnswer>
            <p>Equal subdivisions of a turn cut the disk into equal-area sectors. Refining those subdivisions gives the same proportion for any angle.
                A full turn measures 2π radians, so the sector takes the fraction θ/(2π) of the disk.</p>
            <p>The disk area is πr², giving <strong>A = (θ/(2π))πr² = r²θ/2</strong>.</p>
            <p>Here the fraction of a turn is {exact(data.fractionOfTurn)} and the disk area is {exact(data.diskArea)} {data.unit}².
                Their product is <strong>{exact(data.sectorArea)} {data.unit}²</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
