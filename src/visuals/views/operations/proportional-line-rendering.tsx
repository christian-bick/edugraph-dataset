import type {SignedProportionalLineProblem} from '../../../types/problems.ts';
import {GradeEightCoordinateGrid} from './grade-08-coordinate-grid.tsx';
import {exactNumericValue} from './numerical-power-expression-format.tsx';

function DisplacementGraph({data, visible, graphing, markRise}: {
    data: SignedProportionalLineProblem; visible: boolean; graphing: boolean; markRise: boolean;
}) {
    const {origin, comparison, slopeTriangle} = data;
    const points = graphing ? [origin, comparison] : [slopeTriangle.start, slopeTriangle.end];
    const {start, corner, end, rise} = slopeTriangle;
    return <GradeEightCoordinateGrid extent={data.extent} xLabel="Time t (seconds)" yLabel="Displacement d (meters)">
        {({x, y}) => visible && <>
            <line x1={x(origin.x)} y1={y(origin.y)} x2={x(comparison.x)} y2={y(comparison.y)} stroke="#1d4ed8" strokeWidth="3" />
            {markRise && <>
                <line x1={x(start.x)} y1={y(start.y)} x2={x(corner.x)} y2={y(corner.y)}
                    stroke="#a21caf" strokeWidth="2" strokeDasharray="4 4" data-role="slope-run" />
                {rise !== 0 && <line x1={x(corner.x)} y1={y(corner.y)} x2={x(end.x)} y2={y(end.y)}
                    stroke="#a21caf" strokeWidth="2" strokeDasharray="4 4" data-role="slope-rise" />}
            </>}
            {points.map(({x: px, y: py}, index) => <g key={px} data-role="proportional-graph-point" data-time={px} data-displacement={py}>
                <circle cx={x(px)} cy={y(py)} r="4.5" fill="#1d4ed8" stroke="white" />
                <text x={x(px) + (index === 0 ? -12 : 8)} y={y(py) - 8} fontSize="13" fill="#1e3a8a" fontWeight="600">
                    {index === 0 ? 'A' : 'B'}
                </text>
            </g>)}
        </>}
    </GradeEightCoordinateGrid>;
}

export function ProportionalLineExercise({data, solved, graphing}: {
    data: SignedProportionalLineProblem; solved: boolean; graphing: boolean;
}) {
    const rate = exactNumericValue(data.slope);
    const {start, end, rise, run} = data.slopeTriangle;
    const direction = data.rise > 0 ? 'Position increases as time increases.' : data.rise < 0
        ? 'Position decreases as time increases.' : 'Position stays the same as time increases.';
    return <main className="w-[660px] max-w-[96vw] space-y-3 rounded-xl border border-slate-300 bg-slate-50 p-5 text-slate-900">
        <h1 className="text-xl font-semibold">{graphing ? 'Graph a proportional relationship' : 'Interpret unit rate as slope'}</h1>
        <p>A cart is on a straight track. Its displacement <var>d</var> is measured from its starting point.
            Positive displacement is to the right. The time <var>t</var> ranges from 0 to {data.run} seconds.</p>
        {graphing ? <p>
            The equation is <strong>d = ({rate})t</strong>. Draw the continuous graph on the given axes.
            Mark the origin and use the signed rate to label a second point.
        </p> : <p>
            The relationship has the form <strong>d = kt</strong>. Read the signed rise and the nonzero run from
            A to B. Find <var>k</var> and explain what its sign and units mean here.
        </p>}
        <DisplacementGraph data={data} visible={!graphing || solved} graphing={graphing} markRise={solved && !graphing} />
        {solved && <section className="space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3" data-role="solution">
            {graphing ? <p>The displacement begins at 0. At {data.run} seconds the equation gives displacement {data.rise} meters.
                Connect A at (0, 0) and B at ({data.run}, {data.rise}) across this time interval.</p>
                : <p>A is ({start.x}, {start.y}) and B is ({end.x}, {end.y}). The rise is
                    {' '}{end.y} − ({start.y}) = {rise} meters and the run is {end.x} − {start.x} = {run} seconds.
                    The quotient {rise}/{run} is <strong>{rate} meters per second</strong>.
                    That is the change in displacement in one second.</p>}
            <p>{direction}</p>
        </section>}
    </main>;
}
