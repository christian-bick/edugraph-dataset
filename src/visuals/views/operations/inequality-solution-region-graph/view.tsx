import {createRoot} from 'react-dom/client';
import type {IntegerPlanePoint, PlaneLine, PlanePoint} from '../../../../types/equations-and-slope.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {GraphedHalfPlane, PlanarInequalityProblem} from '../../../../types/planar-inequality-problems.ts';
import {isPlanarInequalityProblem} from '../../../../types/problem-guards/planar-inequality.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {SquareCoordinateGrid} from '../square-coordinate-grid.tsx';
import {InequalitySolutionRegionGraphViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'inequality-solution-region-graph';
const colors = ['#1e40af', '#9d174d', '#92400e'];
const letter = (index: number) => String.fromCharCode(65 + index);
const value = ({numerator, denominator}: PlanePoint['x']) => numerator / denominator;
const pointText = ({x, y}: IntegerPlanePoint) => `(${x}, ${y})`;
const isOpen = (relation: string) => relation === '<' || relation === '>';

function linearText({a, b}: PlaneLine): string {
    const terms = [[a, 'x'], [b, 'y']] as const;
    return terms.filter(([n]) => n !== 0).map(([n, variable], index) => {
        const sign = n < 0 ? (index ? ' − ' : '−') : (index ? ' + ' : '');
        return sign + (Math.abs(n) === 1 ? '' : Math.abs(n)) + variable;
    }).join('');
}

function Boundary({line, index, x, y}: {line: GraphedHalfPlane; index: number;
    x: (coordinate: number) => number; y: (coordinate: number) => number}) {
    const [p, q] = line.endpoints;
    const x1 = x(value(p.x)), y1 = y(value(p.y)), x2 = x(value(q.x)), y2 = y(value(q.y));
    const position = 0.35 + index * 0.13;
    const cx = x1 + position * (x2 - x1), cy = y1 + position * (y2 - y1);
    const scale = (line.relation === '>' || line.relation === '≥' ? 1 : -1) / Math.hypot(line.a, line.b);
    const dx = line.a * scale, dy = -line.b * scale;
    const tipX = cx + 14 * dx, tipY = cy + 14 * dy;
    return <g stroke={colors[index]} strokeWidth="2.6" fill="none" data-boundary={letter(index)}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={isOpen(line.relation) ? '6 5' : undefined}/>
        <path d={`M ${cx} ${cy} L ${tipX} ${tipY} m ${-5 * dx - 4 * dy} ${-5 * dy + 4 * dx} L ${tipX} ${tipY} l ${-5 * dx + 4 * dy} ${-5 * dy - 4 * dx}`}
            strokeLinecap="round" strokeLinejoin="round"/>
    </g>;
}

function Graph({data, solved}: {data: PlanarInequalityProblem; solved: boolean}) {
    return <SquareCoordinateGrid extent={data.extent}>{({x, y}) => solved && <>
        {data.polygon.length > 0 && <polygon data-role="solution-shading"
            points={data.polygon.map(p => `${x(value(p.x))},${y(value(p.y))}`).join(' ')}
            fill="#10b981" fillOpacity="0.35" stroke="none"/>}
        {data.constraints.map((line, i) => <Boundary key={i} line={line} index={i} x={x} y={y}/>)}
        {data.corners.filter(({point}) => Math.max(Math.abs(value(point.x)), Math.abs(value(point.y))) <= data.extent)
            .map(({point, included}, i) => <circle key={i} data-role={included ? 'included-corner' : 'excluded-corner'}
                cx={x(value(point.x))} cy={y(value(point.y))} r="4.3" stroke="#064e3b" strokeWidth="2"
                fill={included ? '#064e3b' : 'white'}/>)}
    </>}</SquareCoordinateGrid>;
}

export function InequalitySolutionRegionGraphCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateProblemData(id, data, ['kind', 'extent', 'constraints', 'region']);
    if (!isPlanarInequalityProblem(data)) throw new ViewValidationError(id, 'Expected valid planar inequalities and graph evidence.');
    const {constraints, region} = data;
    const system = constraints.length > 1;
    return <main className="w-[660px] max-w-[96vw] space-y-3 rounded-xl border border-slate-300 bg-white p-5 text-slate-900">
        <h1 className="text-xl font-semibold">{system ? 'Graph the common solution region' : 'Graph the solution half-plane'}</h1>
        <ul className="flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-slate-100 px-3 py-2 font-mono text-lg">
            {constraints.map((line, i) => <li key={i} style={{color: colors[i]}}>{letter(i)} · {linearText(line)} {line.relation} {line.c}</li>)}
        </ul>
        <p>Draw {system ? 'each boundary' : 'the boundary'} dashed or solid. Use a test point or sign argument to show
            {system ? ' each admitted side, then shade only the points satisfying every inequality.' : ' which side to shade.'}</p>
        <Graph data={data} solved={payload.isSolutionView}/>
        {payload.isSolutionView && <section className="space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3">
            <p>Each arrow points into its admitted half-plane.</p>
            <ul className="space-y-1">{constraints.map((line, i) => <li key={i}>
                <strong style={{color: colors[i]}}>{letter(i)}</strong> · {linearText(line)} = {line.c}
                {' is '}{isOpen(line.relation) ? 'dashed (excluded)' : 'solid (included in this half-plane)'}.
                At {pointText(line.testPoint)}, {line.testValue} {line.relation} {line.c}.</li>)}</ul>
            {region.kind === 'empty'
                ? <p><strong>Empty intersection.</strong> The larger lower bound and smaller upper bound on {linearText(constraints[0])} are incompatible.</p>
                : <p><strong>{region.kind === 'bounded' ? 'Bounded region.' : 'Unbounded region.'}</strong> The shaded points satisfy
                    {system ? ' every inequality' : ' the inequality'}, including {pointText(region.witness)}.
                    {region.kind === 'unbounded' && ` From that point, repeatedly adding ${pointText(region.direction)} stays in the region beyond this window.`}
                </p>}
        </section>}
    </main>;
}

export const InequalitySolutionRegionGraph = withConfig(InequalitySolutionRegionGraphViewSchema, InequalitySolutionRegionGraphCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<InequalitySolutionRegionGraph payload={payload}/>);
};
