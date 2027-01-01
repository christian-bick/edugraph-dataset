import {useState} from 'react';
import type {LocusIntersectionConstraintsProblem, LocusRadiusCase} from '../../../types/locus-intersection-constraints.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

const names = {
    'separate': 'separate loci',
    'contained': 'one circle lies inside the other',
    'line-tangent': 'tangent to the line',
    'external-tangent': 'external tangency',
    'internal-tangent': 'internal tangency',
    'secant': 'two crossings'
} as const;

function LocusPlot({data, example, solved, compact = false}: {
    data: LocusIntersectionConstraintsProblem; example: LocusRadiusCase; solved: boolean; compact?: boolean
}) {
    const radius = compact ? data.cases.at(-1)!.radius : example.radius;
    const twoCircles = data.arrangement === 'two-circles';
    const centerX = twoCircles ? data.distance : 0;
    const centerY = twoCircles ? 0 : data.distance;
    const fixed = data.arrangement === 'two-circles' ? data.fixedRadius : 0;
    const left = Math.min(-fixed, centerX - radius), right = centerX + radius;
    const bottom = Math.min(-fixed, centerY - radius), top = Math.max(fixed, centerY + radius);
    const scale = Math.min(290 / (right - left), (compact ? 170 : 168) / (top - bottom));
    const x = (n: number) => 180 + (n - (left + right) / 2) * scale;
    const y = (n: number) => (compact ? 99 : 111) - (n - (top + bottom) / 2) * scale;
    return <svg viewBox={compact ? '0 0 360 198' : '0 0 360 222'} role="img"
        aria-label={twoCircles ? 'Two circles with distinct centers' : 'A circle and a straight line'}
        className={compact ? 'mx-auto block w-full' : 'mx-auto block h-[218px] w-full max-w-[410px]'}
        data-role={compact ? 'locus-boundary-example' : 'varying-locus-plot'}>
        {twoCircles
            ? <circle cx={x(0)} cy={y(0)} r={fixed * scale} stroke="#1e40af" strokeWidth="2.5" fill="#dbeafe" fillOpacity="0.35" />
            : <line x1="20" x2="340" y1={y(0)} y2={y(0)} stroke="#1e40af" strokeWidth="2.5" />}
        <circle cx={x(centerX)} cy={y(centerY)} r={example.radius * scale} stroke="#9d174d"
            strokeWidth="2.5" fill="#fce7f3" fillOpacity="0.35" />
        <line x1={x(0)} y1={y(0)} x2={x(centerX)} y2={y(centerY)} stroke="#64748b" strokeWidth="1.25" strokeDasharray="4 3" />
        {twoCircles && <>
            <circle cx={x(0)} cy={y(0)} r="3" fill="#1e3a8a" />
            <text x={x(0) - 7} y={y(0) - 7} textAnchor="end" fontSize="16" fontWeight="700" fill="#172554" stroke="white" strokeWidth="2" paintOrder="stroke">A</text>
        </>}
        <circle cx={x(centerX)} cy={y(centerY)} r="3" fill="#831843" />
        <text x={x(centerX) + 7} y={y(centerY) - 7} fontSize="16" fontWeight="700" fill="#831843" stroke="white" strokeWidth="2" paintOrder="stroke">{twoCircles ? 'B' : 'O'}</text>
        {!twoCircles && <text x="332" y={y(0) - 7} textAnchor="end" fontSize="17" fontWeight="600" fill="#172554">ℓ</text>}
        {solved && example.points.map((point, index) => <circle cx={x(point.x)} cy={y(point.y)} key={index}
            r={compact ? 6.5 : 4.8} fill="#047857" stroke="white" strokeWidth="1.5" data-role="admissible-locus-point" />)}
    </svg>;
}

function CaseExplanation({data}: {data: LocusIntersectionConstraintsProblem}) {
    const [lower, upper] = data.tangentRadii;
    const pair = data.arrangement === 'two-circles';
    const rows = pair
        ? [
            [`0 < r < ${lower}`, 0, data.distance > data.fixedRadius ? 'The circles are too far apart.' : 'The variable circle lies inside the fixed circle.'],
            [`r = ${lower}`, 1, data.distance > data.fixedRadius ? 'External tangency.' : 'Internal tangency.'],
            [`${lower} < r < ${upper}`, 2, 'The circles cross.'],
            [`r = ${upper}`, 1, 'Internal tangency. The variable circle contains the fixed circle.'],
            [`r > ${upper}`, 0, 'The fixed circle lies strictly inside the variable circle.']
        ] : [
            [`0 < r < ${lower}`, 0, 'The radius falls short of the perpendicular distance.'],
            [`r = ${lower}`, 1, 'The circle touches the line at the perpendicular foot.'],
            [`r > ${lower}`, 2, 'The line crosses the circle on both sides of that foot.']
        ];
    const representatives = pair ? [1, lower, lower + 1, upper!, data.cases.at(-1)!.radius] : [1, lower, lower + 1];
    return <WorkedAnswer>
        <p data-role="locus-conditions-proof">{pair
            ? <>If a point is common to the circles, the two radii and the center distance are triangle sides. Thus
                {' '}|{data.fixedRadius} − r| ≤ {data.distance} ≤ {data.fixedRadius} + r. Strict inequalities allow a point on each side of AB.
                Equality puts the point on AB and gives one position.</>
            : <>The shortest distance from O to ℓ is the perpendicular distance, {data.distance} cm. Each other point on ℓ is farther away.
                At a larger radius, two points are equally far from the perpendicular foot.</>}</p>
        <table className="w-full border-collapse text-sm" aria-label="Possible positions by radius">
            <thead><tr className="border-b border-emerald-300 text-left">
                <th scope="col" className="px-2 py-1">Radius in cm</th><th scope="col" className="px-2 py-1">Positions</th>
                <th scope="col" className="px-2 py-1">Reason</th>
            </tr></thead>
            <tbody>{rows.map(([condition, number, reason]) => <tr key={condition} className="border-b border-emerald-200">
                <th scope="row" className="whitespace-nowrap px-2 py-1 text-left font-mono">{condition}</th>
                <td className="px-2 py-1 text-center">{number}</td><td className="px-2 py-1">{reason}</td>
            </tr>)}</tbody>
        </table>
        <div className="flex flex-wrap justify-center gap-1">
            {representatives.map(radius => <figure key={radius} className="w-[116px] rounded bg-white p-1 text-center text-xs">
                <LocusPlot data={data} example={data.cases[radius - 1]!} solved compact />
                <figcaption>r = {radius} cm</figcaption>
            </figure>)}
        </div>
    </WorkedAnswer>;
}

export function LocusSolvabilityTask({data, solved}: {data: LocusIntersectionConstraintsProblem; solved: boolean}) {
    const [radius, setRadius] = useState(data.initialRadius);
    const example = data.cases[radius - 1]!, maximum = data.cases.at(-1)!.radius;
    return <ExerciseCard title="When can the point be constructed?">
        {data.arrangement === 'line-circle'
            ? <p>Point P must lie on line ℓ and be r cm from O. The perpendicular distance from O to ℓ is {data.distance} cm.</p>
            : <p>Point P must be {data.fixedRadius} cm from A and r cm from B. A and B are {data.distance} cm apart.</p>}
        <p>Represent both conditions as loci. Vary r and explain when there are zero, one or two positions for P.
            Give the exact radii where there is one position.</p>
        <section className="space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-2" aria-label="Explore the two loci">
            <LocusPlot data={data} example={example} solved={solved} />
            <div className="mx-auto flex max-w-[420px] items-center gap-3 text-base">
                <label htmlFor="locus-radius">Radius r</label>
                <input id="locus-radius" type="range" min={1} max={maximum} step={1} value={radius}
                    aria-valuetext={`${radius} centimeters`} className="min-w-0 flex-1 accent-fuchsia-800"
                    onChange={event => setRadius(Number(event.target.value))} />
                <output htmlFor="locus-radius" className="min-w-12 text-right font-mono" data-role="locus-current-radius">{radius} cm</output>
            </div>
            {solved && <p className="text-center text-sm text-emerald-900" data-role="locus-current-count" aria-live="polite">
                {example.points.length} admissible {example.points.length === 1 ? 'position' : 'positions'} · {names[example.relation]}
            </p>}
        </section>
        {solved && <CaseExplanation data={data} />}
    </ExerciseCard>;
}
