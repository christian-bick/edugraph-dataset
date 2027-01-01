import {useState} from 'react';
import {isCircleTheorem, makeDiameterTangentConstruction, type CircleTheoremProblem,
    type DiameterTangentStudy} from '../../../../types/circle-theorem-problems.ts';
import type {PlaneCoordinatePair as Point} from '../../../../types/geometry-problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';

function tangentDiagram(data: CircleTheoremProblem, study: DiameterTangentStudy, contact: 0 | 1, answer: boolean) {
    const o = data.center, p = study.external, m = study.auxiliaryCenter, t = study.contacts[contact];
    const radius = data.radius, auxiliary = study.auxiliaryRadius;
    const left = Math.min(o[0] - radius, m[0] - auxiliary), right = Math.max(o[0] + radius, m[0] + auxiliary);
    const bottom = Math.min(o[1] - radius, m[1] - auxiliary), top = Math.max(o[1] + radius, m[1] + auxiliary);
    const scale = Math.min(290 / (right - left), 164 / (top - bottom));
    const project = ([x, y]: Point): Point => [172 + (x - (left + right) / 2) * scale, 104 - (y - (bottom + top) / 2) * scale];
    const O = project(o), P = project(p), M = project(m), T = project(t);
    const line = (from: Point, to: Point, dashed = false) => <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]}
        stroke={dashed ? '#475569' : '#1e3a8a'} strokeWidth="2" strokeDasharray={dashed ? '5 4' : undefined} />;
    const unitTo = (end: Point) => {
        const x = end[0] - T[0], y = end[1] - T[1], length = Math.hypot(x, y);
        return [x / length, y / length] as const;
    };
    const [ox, oy] = unitTo(O), [px, py] = unitTo(P);
    const corner = (r: number, s: number) => [T[0] + 8 * (r * ox + s * px), T[1] + 8 * (r * oy + s * py)].join(',');
    const labelT = t[1] < o[1] ? 13 : -13;
    return <svg viewBox="0 0 344 208" role="img" aria-label="The given circle and the auxiliary circle with OP as diameter"
        className="mx-auto w-full max-w-[410px]" data-role="diameter-tangent-diagram">
        <circle cx={O[0]} cy={O[1]} r={radius * scale} fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2" />
        <circle cx={M[0]} cy={M[1]} r={auxiliary * scale} fill="none" stroke="#0f766e" strokeWidth="2" strokeDasharray="5 4" />
        {line(O, P, true)}{line(O, T)}{line(T, P)}
        {answer && <polyline data-role="inferred-right-angle" points={[corner(1, 0), corner(1, 1), corner(0, 1)].join(' ')}
            fill="none" stroke="#047857" strokeWidth="2" />}
        {([['O', O, 13], ['M', M, 13], ['P', P, 13], ['T', T, labelT]] as const).map(([label, [x, y], offset]) =>
            <g key={label} data-point={label}><circle cx={x} cy={y} r="3" fill="#172554" />
                <text x={x} y={y + offset} textAnchor="middle" dominantBaseline="central" fontWeight="bold" fontSize="13"
                    fill="#172554" stroke="#fff" strokeWidth="3" paintOrder="stroke">{label}</text></g>)}
    </svg>;
}

function DigitalTangentConstruction({data, answer}: {data: CircleTheoremProblem; answer: boolean}) {
    const initialRatio = Number((data.tangentStudy!.auxiliaryRadius * 2 / data.radius).toFixed(2));
    const [bearing, setBearing] = useState(data.bearing);
    const [distance, setDistance] = useState(initialRatio);
    const [contact, setContact] = useState<0 | 1>(0);
    const model = makeDiameterTangentConstruction(data.center, data.radius, bearing, distance);
    return <>
        <div className="flex flex-wrap gap-3 rounded-lg border border-slate-200 bg-white p-3 text-sm">
            <label className="grid gap-1">Direction of P · {bearing}°
                <input type="range" min="0" max="359" value={bearing} onChange={event => setBearing(Number(event.target.value))}
                    aria-label="Direction of point P" /></label>
            <label className="grid gap-1">Distance OP · {distance}r
                <input type="range" min="1.2" max="3.5" step="0.05" value={distance} onChange={event => setDistance(Number(event.target.value))}
                    aria-label="Distance OP in radii" /></label>
            <label className="grid gap-1">Intersection T
                <select value={contact} onChange={event => setContact(event.target.value === '0' ? 0 : 1)}
                    aria-label="Intersection used as T" className="rounded border border-slate-300 px-2">
                    <option value="0">First intersection</option><option value="1">Second intersection</option>
                </select>
            </label>
        </div>
        {tangentDiagram(model, model.tangentStudy!, contact, answer)}
        <section className="space-y-1 rounded-lg bg-slate-100 p-3 text-sm" aria-label="Construction record">
            <h2 className="font-semibold">Construction record</h2>
            <pre className="overflow-x-auto font-mono">{[
                `O = (${data.center.join(', ')}), r = ${data.radius}`,
                'c = Circle(O, r)',
                `P = PointFrom(O, ${bearing}°, ${distance} × r)`,
                'M = Midpoint(O, P)',
                'k = Circle(M, O)',
                `T = Intersection(c, k, ${contact + 1})`,
                'Line(P, T)'
            ].join('\n')}</pre>
        </section>
    </>;
}

export function DiameterTangentProof({data, answer, digital}: {data: CircleTheoremProblem; answer: boolean; digital: boolean}) {
    if (!isCircleTheorem(data) || !data.tangentStudy) {
        throw new ViewValidationError('euclidean-theorem-proof', 'Expected the original circle, an exterior point and their auxiliary circle.');
    }
    return <ExerciseCard title="Prove a tangent using Thales’ theorem">
        <p>Let O be the center of a circle with radius r, and let P be any point outside it. Let M be the midpoint
            of OP. The dashed circle has center M and passes through O and P. Choose either intersection T of the two circles.</p>
        {digital ? <DigitalTangentConstruction key={`${data.center.join(',')}:${data.bearing}:${data.radius}:${data.tangentStudy.auxiliaryRadius}`}
            data={data} answer={answer} /> : tangentDiagram(data, data.tangentStudy, 0, answer)}
        <p>Prove that line PT is tangent to the original circle at T.
            {digital && ' Use the construction record and explain why moving P outside the circle or switching intersections preserves the result.'}</p>
        {answer && <WorkedAnswer>
            <p>Because OP &gt; r, the point of the original circle on segment OP lies inside the auxiliary circle.
                The opposite point lies outside it. Each arc between those points crosses the auxiliary circle, giving two choices for T.</p>
            <p>OP is a diameter of the auxiliary circle. Since T lies on that circle, Thales’ theorem gives ∠OTP = 90°.
                Thus line PT is perpendicular to OT at T.</p>
            <p>T also lies on the original circle, so OT is a radius ending at T. A line perpendicular to the radius
                at its endpoint on the circle is tangent there. Hence PT is tangent to the original circle at T.</p>
            <p>The deductions use only OP &gt; r and the two circle memberships, so they hold for every exterior P and either intersection.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
