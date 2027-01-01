import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {DerivativeGraphPanel, requireDerivativeGraph} from '../function-derivative-graph-display.tsx';
import {signedInteger} from '../polynomial-operation-display.tsx';
import {SketchPrimitiveGraphViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'sketch-primitive-graph';

export function SketchPrimitiveGraphCore({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = requireDerivativeGraph(viewId, payload.problem.data, 'primitive');
    const risesInside = data.slopes[1] > 0;
    const [left, right] = data.derivativeZeros.map(signedInteger);
    return <ExerciseCard title="Sketch a function from its derivative">
        <p>The upper graph gives f′ for −3 &lt; x &lt; 3. Sketch one possible graph of f on the lower axes. Use the signs, zeros
            and sizes of the derivative to match its slope and turning behavior.</p>
        {data.anchored && <p>Your sketch must pass through the marked point (0, {signedInteger(data.valueAtZero)}).</p>}
        <DerivativeGraphPanel data={data} quantity="derivative" reveal />
        <DerivativeGraphPanel data={data} quantity="function" reveal={payload.isSolutionView} />
        {payload.isSolutionView && <WorkedAnswer>
            <p>Between x = {left} and x = {right}, f′ is {risesInside ? 'positive' : 'negative'}, so f
                {' '}{risesInside ? 'increases' : 'decreases'}. Outside those zeros, its slopes have the opposite sign.</p>
            <p>The graph turns from {risesInside ? 'falling to rising' : 'rising to falling'} at x = {left}, and reverses again at x = {right}.
                Larger magnitudes of f′ produce steeper parts of the curve.</p>
            <p>{data.anchored ? <>The marked point fixes the vertical position at f(0) = {signedInteger(data.valueAtZero)}.</>
                : <>This example uses f(0) = 0. Every vertical translation keeps the same slopes and also works.</>}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const SketchPrimitiveGraph = withConfig(SketchPrimitiveGraphViewSchema, SketchPrimitiveGraphCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<SketchPrimitiveGraph payload={payload} />);
};
