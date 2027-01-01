import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {BehaviorRules, ClosedExtrema, requireDerivativeBehavior} from '../derivative-behavior-display.tsx';
import {signedInteger} from '../polynomial-operation-display.tsx';
import {ClosedIntervalExtremaViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'closed-interval-extrema';

export function ClosedIntervalExtremaCore({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = requireDerivativeBehavior(viewId, payload.problem.data, 'closed-extrema');
    const closed = data.closed!;
    const [start, end] = closed.domain;
    return <ExerciseCard title="Find the absolute extrema on an interval">
        <BehaviorRules data={data} />
        <p>Restrict f to [{signedInteger(start)}, {signedInteger(end)}]. Use f′ to find all interior critical inputs. Compare those values with both endpoints and report both extrema and every input attaining them.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>The factored derivative is zero at x = {data.critical.map(({input}) => signedInteger(input)).join(', ')}.
                All three inputs lie inside the given interval.</p>
            <ClosedExtrema data={closed} />
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const ClosedIntervalExtrema = withConfig(ClosedIntervalExtremaViewSchema, ClosedIntervalExtremaCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<ClosedIntervalExtrema payload={payload} />);
};
