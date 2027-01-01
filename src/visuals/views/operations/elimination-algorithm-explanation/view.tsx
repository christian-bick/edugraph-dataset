import {createRoot} from 'react-dom/client';
import type {PlaneLine} from '../../../../types/equations-and-slope.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPlanarLinearSystemProblem} from '../../../../types/problem-guards/planar-linear-system.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {exactNumericValue} from '../numerical-power-expression-format.tsx';
import {PlanarSystemEquations} from '../planar-linear-system-rendering.tsx';
import {EliminationAlgorithmExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'elimination-algorithm-explanation';
type Payload = ViewRenderPayload<typeof id>;
const format = ({a, c}: PlaneLine) => `${a === 0 ? '0' : a === 1 ? 'x' : a === -1 ? '−x' : `${a}x`} = ${c}`;

export function EliminationAlgorithmExplanationCore({payload}: {payload: Payload}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isPlanarLinearSystemProblem(data) || data.profile !== 'elimination' || data.elimination.remainder.b !== 0) {
        throw new ViewValidationError(id, 'Expected a system with a trace that eliminates y.');
    }
    const {leftMultiplier, rightMultiplier, remainder} = data.elimination;
    const [first, second] = data.lines;
    const point = data.solution.kind === 'one' ? data.solution.point : undefined;
    return <ExerciseCard title="Explain a linear elimination trace">
        <PlanarSystemEquations data={data} />
        <ol className="list-decimal space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-3 pl-9">
            <li>Keep equation 1.</li>
            <li>Replace equation 2 by <span className="font-mono">{leftMultiplier} × (equation 1) + ({rightMultiplier}) × (equation 2)</span>.</li>
            <li>The replacement simplifies to <strong className="font-mono">{format(remainder)}</strong>.</li>
        </ol>
        <p>Explain the choice of multipliers, why the replacement preserves the joint solutions, and how the last equation determines the remaining steps. What would an identity or a contradiction tell you?</p>
        {isSolutionView && <WorkedAnswer>
            <p>The y-coefficients {first.b} and {second.b} are multiplied by {leftMultiplier} and {rightMultiplier}, so they sum to zero. This removes y.</p>
            <p>Every solution of the original equations also satisfies their weighted sum. Conversely, subtract {leftMultiplier} times the kept equation from the replacement and divide by {rightMultiplier} to recover equation 2. This is possible because {rightMultiplier} is nonzero.</p>
            {point && <p>Divide the new equation by {remainder.a} to get x = {exactNumericValue(point.x)}. Substituting it into equation 1 and dividing by {first.b} gives y = {exactNumericValue(point.y)}. The unique solution is <strong>({exactNumericValue(point.x)}, {exactNumericValue(point.y)})</strong>.</p>}
            <p>{data.solution.kind === 'all-on-line' ? 'This last line is an identity.' : 'A last line of 0 = 0 is an identity.'} In that case, every solution of equation 1 solves the complete system.</p>
            <p>{data.solution.kind === 'none' ? 'This last line is a contradiction.' : 'A last line of 0 equal to a nonzero constant is a contradiction.'} In that case, the system has no solution.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(EliminationAlgorithmExplanationViewSchema, EliminationAlgorithmExplanationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
