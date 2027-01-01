import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {LocalSlopePlot, requireLocalRate} from '../local-rate-display.tsx';
import {factorText, signedInteger} from '../polynomial-operation-display.tsx';
import {GraphTangentSlopeViewSchema, type GraphTangentSlopeViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'graph-tangent-slope';

export function GraphTangentSlopeCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>; config: GraphTangentSlopeViewConfig;
}) {
    const data = requireLocalRate(VIEW_ID, payload.problem.data, 'tangent');
    const [first, second] = data.tangentPoints!;
    const solved = payload.isSolutionView;
    return <ExerciseCard title="Read the slope of a tangent">
        <p>The dashed line is tangent to the curve at the dark point. Read the coordinates of the two square marks
            on that line. Use its signed rise and run to find the slope of the curve at the contact.</p>
        <LocalSlopePlot data={data} answer={solved} />
        {solved && <WorkedAnswer>
            <p>The tangent marks are ({signedInteger(first.x)}, {signedInteger(first.y)}) and
                {' '}({signedInteger(second.x)}, {signedInteger(second.y)}).</p>
            <p>Rise ÷ run = ({signedInteger(second.y)} − {factorText(first.y)}) ÷ ({signedInteger(second.x)} − {factorText(first.x)})
                = <strong>{signedInteger(data.derivative.atInput)}</strong>.</p>
            <p>This tangent slope is the instantaneous slope of the curve at x = {signedInteger(data.at)}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const GraphTangentSlope = withConfig(GraphTangentSlopeViewSchema, GraphTangentSlopeCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<GraphTangentSlope payload={payload} />);
    };
}
