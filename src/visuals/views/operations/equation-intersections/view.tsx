import {createRoot} from 'react-dom/client';
import type {FunctionIntersectionProblem} from '../../../../types/function-intersection-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {linearIntersectionSides} from '../../../../types/problem-guards/equation-method.ts';
import {isExactQuadraticIntersection} from '../../../../types/problem-guards/quadratic-function-intersections.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {affineSideText, equationNumber, LinearEquationPremise, validateExactLinearIntersection} from '../linear-equation-method-rendering.tsx';
import {SquareCoordinateGrid} from '../square-coordinate-grid.tsx';
import {QuadraticEquationIntersections} from '../quadratic-equation-intersections.tsx';
import {EquationIntersectionsViewSchema, type EquationIntersectionsViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const id = 'equation-intersections';
const colors = {f: '#1e40af', g: '#9d174d'};
const number = equationNumber;

function EquationGraph({data, solved}: {data: FunctionIntersectionProblem; solved: boolean}) {
    const {extent} = data;
    const {point} = data.roots[0]!;
    const halfUnits = Array.from({length: 2 * extent}, (_, i) => i - extent + 0.5);
    return <figure data-role="linear-equation-graph">
        <SquareCoordinateGrid extent={extent}>{({x, y}) => <>
            {halfUnits.map(tick => <g key={tick} stroke="#e2e8f0" strokeDasharray="1 3">
                <line x1={x(tick)} x2={x(tick)} y1={y(extent)} y2={y(-extent)} />
                <line x1={x(-extent)} x2={x(extent)} y1={y(tick)} y2={y(tick)} />
            </g>)}
            {solved && <>
                <defs><clipPath id="linear-equation-plot"><rect x={x(-extent)} y={y(extent)}
                    width={x(extent) - x(-extent)} height={y(-extent) - y(extent)} /></clipPath></defs>
                <g clipPath="url(#linear-equation-plot)">
                    {(['f', 'g'] as const).map(name => <polyline key={name}
                        aria-label={name === 'f' ? 'Graph of the left side' : 'Graph of the right side'}
                        fill="none" stroke={colors[name]} strokeWidth="2.6" strokeDasharray={name === 'g' ? '7 3' : undefined}
                        points={data.curves[name][0]!.map(p => `${x(p.x)},${y(p.y)}`).join(' ')} />)}
                    <line x1={x(point.x)} y1={y(point.y)} x2={x(point.x)} y2={y(0)} stroke="#065f46" strokeDasharray="3 3" />
                    <circle data-role="exact-intersection" cx={x(point.x)} cy={y(point.y)} r="4.3" fill="#065f46" stroke="white" strokeWidth="1.5" />
                </g>
            </>}
        </>}</SquareCoordinateGrid>
        <figcaption className="text-center text-sm text-slate-700">
            Dotted grid lines mark half units. {solved && <>Solid blue is the left side. Dashed red is the right side.</>}
        </figcaption>
    </figure>;
}

export function EquationIntersectionsCore({config, payload}: {config: EquationIntersectionsViewConfig; payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (isExactQuadraticIntersection(data)) {
        if (typeof config.digital !== 'boolean') throw new ViewValidationError(id, 'Expected a prepared presentation mode.');
        return <QuadraticEquationIntersections data={data} digital={config.digital}
            solved={payload.isSolutionView} key={`${payload.seed}/${payload.isSolutionView}/${data.horizontalShift}/${data.verticalShift}/${data.quadraticLinearSlope}/${data.level}`} />;
    }
    validateExactLinearIntersection(id, data);
    const solved = payload.isSolutionView;
    const sides = linearIntersectionSides(data);
    const {point} = data.roots[0]!;
    return <ExerciseCard title={config.digital ? 'Solve with a graphing tool' : 'Solve by graphing both sides'}>
        <LinearEquationPremise sides={sides} />
        <p>{config.digital
            ? 'Enter both plot rules, then use the intersection tool to find their common point.'
            : 'Plot the left side and the right side as two lines on the same grid. Mark where they meet.'}
            {' '}Give the input that solves the equation and check it in both sides.</p>
        {!solved && <fieldset className="grid grid-cols-3 gap-3 rounded-lg border border-slate-300 bg-slate-50 p-2 text-sm" data-role="graphing-tool">
            <label className="font-semibold">Plot 1 rule
                <input aria-label="Plot 1 rule" className="block w-full rounded border border-slate-400 bg-white px-2 py-1 font-mono" />
            </label>
            <label className="font-semibold">Plot 2 rule
                <input aria-label="Plot 2 rule" className="block w-full rounded border border-slate-400 bg-white px-2 py-1 font-mono" />
            </label>
            <label className="font-semibold">Intersection (x, y)
                <input aria-label="Intersection coordinates" className="block w-full rounded border border-slate-400 bg-white px-2 py-1 font-mono" />
            </label>
        </fieldset>}
        {config.digital && solved && <dl className="grid grid-cols-[auto_1fr] gap-x-4 rounded-lg border border-slate-300 bg-slate-50 p-2 text-base" data-role="graphing-tool">
            <dt>Plot 1</dt><dd className="font-mono">y = {affineSideText(sides[0])}</dd>
            <dt>Plot 2</dt><dd className="font-mono">y = {affineSideText(sides[1])}</dd>
            <dt>Intersect plots 1 and 2</dt><dd className="font-mono">{`(${number(point.x)}, ${number(point.y)})`}</dd>
        </dl>}
        <EquationGraph data={data} solved={solved} />
        {solved && <WorkedAnswer>
            <p>The lines meet at ({number(point.x)}, {number(point.y)}). The coordinates give the input and common output, respectively.</p>
            <p>Check <strong><i>x</i> = {number(point.x)}</strong> in the original equation.</p>
            <p data-role="graph-intersection-check" className="font-mono">
                {affineSideText(sides[0], `(${number(point.x)})`)} = {number(point.y)} = {affineSideText(sides[1], `(${number(point.x)})`)}
            </p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const EquationIntersections = withConfig(EquationIntersectionsViewSchema, EquationIntersectionsCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<EquationIntersections payload={payload} />);
};
