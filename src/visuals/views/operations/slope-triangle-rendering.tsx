import type {SlopeTriangleProblem} from '../../../types/problems.ts';
import {GradeEightCoordinateGrid} from './grade-08-coordinate-grid.tsx';
import {exactNumericValue} from './numerical-power-expression-format.tsx';

function SlopeGraph({data, showTriangles}: {data: SlopeTriangleProblem; showTriangles: boolean}) {
    const [left, right] = data.triangles;
    const colors = ['#1d4ed8', '#a21caf'];
    return <GradeEightCoordinateGrid extent={data.extent}>
        {({x, y}) => <>
            <line x1={x(left.start.x)} y1={y(left.start.y)} x2={x(right.end.x)} y2={y(right.end.y)}
                stroke="#0f172a" strokeWidth="2.5" />
            {showTriangles && data.triangles.map(({start, corner, end}, index) => <g key={start.x} data-role="slope-triangle">
                <polygon points={`${x(start.x)},${y(start.y)} ${x(corner.x)},${y(corner.y)} ${x(end.x)},${y(end.y)}`}
                    fill={colors[index]} fillOpacity="0.13" stroke={colors[index]} strokeWidth="2" />
                <path d={`M ${x(corner.x) - 9} ${y(corner.y)} v ${end.y > corner.y ? -9 : 9} h 9`}
                    fill="none" stroke={colors[index]} strokeWidth="1.5" />
                <text x={(x(start.x) + x(end.x)) / 2} y={y(corner.y) + (end.y > corner.y ? 17 : -8)}
                    textAnchor="middle" fontSize="14" fontWeight="600" fill={colors[index]}>{index === 0 ? 'I' : 'II'}</text>
            </g>)}
            <circle cx={x(0)} cy={y(data.intercept)} r="4.5" fill="#0f172a" />
            <circle cx={x(right.end.x)} cy={y(right.end.y)} r="4.5" fill="#0f172a" />
        </>}
    </GradeEightCoordinateGrid>;
}

export function ConstantSlopeExplanation({data, solved}: {data: SlopeTriangleProblem; solved: boolean}) {
    return <main className="w-[660px] max-w-[96vw] space-y-3 rounded-xl border border-slate-300 bg-slate-50 p-5 text-slate-900">
        <h1 className="text-xl font-semibold">Why does a line have constant slope?</h1>
        <p>Triangles I and II use different pairs of points on the same line. Read each run from left to right.</p>
        <SlopeGraph data={data} showTriangles />
        {solved ? <section className="space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3" data-role="solution">
            <p>Each triangle has a right angle and the same acute angle between a horizontal leg and the line. They are similar by angle-angle.</p>
            <p>For I, rise/run = {data.triangles[0].rise}/{data.triangles[0].run}. For II, rise/run = {data.triangles[1].rise}/{data.triangles[1].run}.
                Both simplify to <strong>{exactNumericValue(data.slope)}</strong>.</p>
            <p>Any two distinct points, ordered left to right, make the same kind of triangle. Similarity makes the leg ratios equal,
                and the sign of the rise is the same along the line. A horizontal line has rise 0 for every nonzero run.</p>
        </section> : <p>
            Measure the signed rise and the run for each triangle. Explain why the triangles are similar and why the same
            slope results for any pair of distinct points on this line. What happens for a horizontal line?
        </p>}
    </main>;
}

export function SlopeEquationDerivation({data, solved, throughOrigin}: {
    data: SlopeTriangleProblem; solved: boolean; throughOrigin: boolean;
}) {
    const anchor = throughOrigin ? '(0, 0)' : '(0, b)';
    return <main className="w-[650px] max-w-[96vw] space-y-3 rounded-xl border border-slate-300 bg-slate-50 p-5 text-slate-900">
        <h1 className="text-xl font-semibold">Derive a line equation {throughOrigin ? 'through the origin' : 'from its vertical intercept'}</h1>
        <p>The diagram illustrates a nonvertical line of slope <var>m</var> through {anchor}. Take an arbitrary point
            (<var>x</var>, <var>y</var>) on the line.</p>
        <SlopeGraph data={data} showTriangles={false} />
        {solved ? <section className="space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3" data-role="solution">
            <p>For <var>x</var> ≠ 0, the horizontal change from {anchor} is <var>x</var>, and the vertical change is {throughOrigin ? 'y' : 'y − b'}.</p>
            <p>Using rise ÷ run gives <strong>{throughOrigin ? 'm = y/x' : 'm = (y − b)/x'}</strong>.
                Multiplying by <var>x</var>{throughOrigin ? '' : ' and adding b'} gives <strong>{throughOrigin ? 'y = mx' : 'y = mx + b'}</strong>.</p>
            <p>The rule also gives the correct output at <var>x</var> = 0, namely {throughOrigin ? '0' : 'b'}.
                {throughOrigin ? ' A horizontal line through the origin has m = 0 and y = 0.' : ' If b = 0 the rule becomes y = mx.'}</p>
        </section> : <p>
            Write the slope as rise divided by run from {anchor} to (<var>x</var>, <var>y</var>) for <var>x</var> ≠ 0.
            Derive a rule for <var>y</var> in terms of <var>x</var> and check the rule at <var>x</var> = 0.
        </p>}
    </main>;
}
