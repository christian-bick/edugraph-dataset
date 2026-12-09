import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {decimal, Exhaustion, FunctionPremises, IntersectionGraph, validateFunctionPair} from '../function-intersection-rendering.tsx';
import {FunctionIntersectionExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'function-intersection-explanation';
export function FunctionIntersectionExplanationCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateFunctionPair(id, data);
    return <ExerciseCard title="Why do the intersection inputs solve the equation?">
        <FunctionPremises data={data}/>
        <p>Use the graphs to explain both directions. Why does the x-coordinate of each intersection solve f(x) = g(x)?
            How does every solution on this domain give an intersection?</p>
        <IntersectionGraph data={data} solved={payload.isSolutionView}/>
        {payload.isSolutionView && <WorkedAnswer>
            <p>If (a, b) lies on both graphs, then f(a) = b and g(a) = b. Thus a solves f(x) = g(x).</p>
            <p>Conversely, if a is in the common domain and f(a) = g(a), the point (a, f(a)) is also (a, g(a)).
                It belongs to both graphs. The solution is its input a.</p>
            <p>The marked {data.roots.length === 1 ? 'point is' : 'points are'} near {data.roots.map(({point}) =>
                `(${decimal(point.x, 3)}, ${decimal(point.y, 3)})`).join(' and ')}.</p>
            <Exhaustion data={data}/>
        </WorkedAnswer>}
    </ExerciseCard>;
}
export const FunctionIntersectionExplanation = withConfig(FunctionIntersectionExplanationViewSchema, FunctionIntersectionExplanationCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<FunctionIntersectionExplanation payload={payload}/>);
};
