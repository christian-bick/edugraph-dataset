import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isPowerRootMethodTraceProblem} from '../../../../types/power-root-method-trace.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {PowerRootRequest, RootBracketResult} from '../power-root-method-display.tsx';
import {PowerRootMethodChoiceViewSchema, type PowerRootMethodChoiceViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'power-root-method-choice';

export function PowerRootMethodChoiceCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>; config: PowerRootMethodChoiceViewConfig}) {
    const {data} = payload.problem;
    if (!isPowerRootMethodTraceProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected one exact power or root iteration.');
    return <ExerciseCard title="Choose a procedure for the result">
        <PowerRootRequest data={data} />
        <p>Choose either repeated multiplication or interval narrowing by testing squares. Explain the starting value or
            interval, what one update does, and when to stop.</p>
        {payload.isSolutionView && <WorkedAnswer>
            {data.operation === 'power'
                ? <p><strong>Use repeated multiplication.</strong> Start with 1. Multiply by {data.base} once per update and stop
                    after {data.exponent} updates, so exactly {data.exponent} copies of {data.base} have been multiplied.
                    The result is {data.products.at(-1)}.</p>
                : <><p><strong>Narrow a bracket by testing squares.</strong> Start at [{data.trace.seed.join(', ')}] because the
                    squares of its endpoints lie on opposite sides of {data.radicand}. Test the square of the midpoint
                    and keep the half that still contains the positive root. Stop after {data.updates} updates.</p>
                    <RootBracketResult data={data} /></>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const PowerRootMethodChoice = withConfig(PowerRootMethodChoiceViewSchema, PowerRootMethodChoiceCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<PowerRootMethodChoice payload={payload} />);
    };
}
