import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {DerivativeGraphPanel, requireDerivativeGraph, SlopeReferences} from '../function-derivative-graph-display.tsx';
import {signedInteger} from '../polynomial-operation-display.tsx';
import {SketchDerivativeGraphViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'sketch-derivative-graph';

export function SketchDerivativeGraphCore({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = requireDerivativeGraph(viewId, payload.problem.data, 'derivative');
    const corner = data.slopeChange!;
    return <ExerciseCard title="Sketch the derivative from a graph">
        <p>Use the shape and the marked reference inputs to estimate tangent slopes. On the lower axes, sketch f′ for −3 &lt; x &lt; 3.
            Show positive and negative values, zeros and relative magnitudes. Leave out inputs without a finite derivative.</p>
        <DerivativeGraphPanel data={data} quantity="function" reveal />
        <DerivativeGraphPanel data={data} quantity="derivative" reveal={payload.isSolutionView} />
        {payload.isSolutionView && <WorkedAnswer>
            <SlopeReferences data={data} />
            <p>The smooth horizontal tangents occur at x = {data.derivativeZeros.map(signedInteger).join(' and ')}, giving zeros of f′.
                The sign of f′ follows the direction of f, and steeper tangents give larger values of |f′|.</p>
            <p>At x = 0 the left tangent tends to slope {signedInteger(corner.before)} and the right tangent tends to slope {signedInteger(corner.after)}.
                These different one-sided slopes leave a gap in f′ at x = 0, shown by the two open circles.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const SketchDerivativeGraph = withConfig(SketchDerivativeGraphViewSchema, SketchDerivativeGraphCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<SketchDerivativeGraph payload={payload} />);
};
