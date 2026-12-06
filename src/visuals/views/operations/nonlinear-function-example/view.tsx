import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFunctionGraphsProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExerciseCard, NumberPairsTable, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {NonlinearFunctionExampleViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'nonlinear-function-example';

export function NonlinearFunctionExampleCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isFunctionGraphsProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    if (data.relation.kind !== 'quadratic') throw new ViewValidationError(VIEW_ID, 'Expected a nonlinear witness.');
    const {points, factor, firstRate, secondRate} = data.relation;
    return <ExerciseCard title="Give a nonlinear function">
        <p>Give a rule or a table with one output per input and a graph that is not a straight line. Use the inputs {points.map(point => point.x).join(', ')}. Compare the average rates between consecutive inputs to support your example.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>One valid example is y = {factor === 1 ? '' : factor}x². Every input has exactly one output.</p>
            <NumberPairsTable points={points} />
            <p>The consecutive average rates are {firstRate} and {secondRate}. They differ, so the three points are not on a single line.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const NonlinearFunctionExample = withConfig(NonlinearFunctionExampleViewSchema, NonlinearFunctionExampleCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<NonlinearFunctionExample payload={payload} />);
    };
}
