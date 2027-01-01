import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSignedAffineQuantityProblem} from '../../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CoordinatePlot, ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {affineNumber, affineOperand, AffineRuleLine} from '../affine-context-display.tsx';
import {AffineParameterCrosswalkViewSchema, type AffineParameterCrosswalkViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'affine-parameter-crosswalk';

export function AffineParameterCrosswalkCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>; config: AffineParameterCrosswalkViewConfig}) {
    const {data} = payload.problem;
    if (!isSignedAffineQuantityProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected a signed affine relationship.');
    const {relation: {slope, intercept, points}, parameterWitness: {initial, first, second, inputDifference, outputDifference}} = data;
    const solved = payload.isSolutionView;
    return <ExerciseCard title="Find the same parameters in three places">
        <p>Mark the coefficient of x and the constant term in the rule. Use the table differences, the graph’s rise and run,
            and the y-intercept to explain where you see those same values.</p>
        <AffineRuleLine slope={slope} intercept={intercept} mark={solved} />
        <div className="grid items-start gap-4 sm:grid-cols-[auto_1fr]">
            <table className="border-collapse bg-white text-center">
                <thead><tr className="bg-slate-100">{['Input x', 'Output y'].map(label =>
                    <th key={label} scope="col" className="border border-slate-300 px-3 py-1">{label}</th>)}</tr></thead>
                <tbody>{points.map(({x, y}) => <tr key={x} className={solved
                    ? x === 0 ? 'bg-amber-100' : x === first.x || x === second.x ? 'bg-teal-100' : undefined
                    : undefined}>
                    <td className="border border-slate-300 px-3 py-1">{affineNumber(x)}</td>
                    <td className="border border-slate-300 px-3 py-1">{affineNumber(y)}</td>
                </tr>)}</tbody>
            </table>
            <CoordinatePlot scalePoints={points} points={points} line={points} labeledPoints={points} xLabel="x" yLabel="y"
                annotations={solved ? ({x, y}) =>
                    <g aria-label="Highlighted run, rise and intercept">
                        <path d={`M ${x(first.x)} ${y(first.y)} H ${x(second.x)} V ${y(second.y)}`}
                            fill="none" stroke="#0f766e" strokeWidth="4" strokeDasharray="7 4" />
                        {[first, second].map(point =>
                            <circle key={point.x} cx={x(point.x)} cy={y(point.y)} r="5" fill="#0f766e" stroke="white" />)}
                        <circle cx={x(initial.x)} cy={y(initial.y)} r="6" fill="#b45309" stroke="white" />
                    </g> : undefined} />
        </div>
        {solved && <WorkedAnswer>
            <p><strong className="text-teal-800">Coefficient {affineNumber(slope)}.</strong> The highlighted table rows give
                a change in x of {second.x} − {first.x} = {inputDifference} and a change in y of {affineNumber(second.y)} − {affineOperand(first.y)} = {affineNumber(outputDifference)}.
                These are the graph’s run and signed rise, so rise ÷ run = {affineNumber(outputDifference)} ÷ {inputDifference} = {affineNumber(slope)}.</p>
            <p><strong className="text-amber-800">Constant {affineNumber(intercept)}.</strong> When x = 0 the table gives
                y = {affineNumber(intercept)}. The graph meets the y-axis at (0, {affineNumber(intercept)}).</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const AffineParameterCrosswalk = withConfig(AffineParameterCrosswalkViewSchema, AffineParameterCrosswalkCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AffineParameterCrosswalk payload={payload} />);
    };
}
