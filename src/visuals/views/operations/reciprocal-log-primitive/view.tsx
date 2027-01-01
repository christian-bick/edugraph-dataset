import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {IntegralNotation, RationalCoefficient, requireElementaryPrimitive} from '../elementary-primitive-display.tsx';
import {ReciprocalLogPrimitiveViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'reciprocal-log-primitive';

export function ReciprocalLogPrimitiveCore({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = requireElementaryPrimitive(viewId, payload.problem.data);
    if (data.task !== 'reciprocal') throw new ViewValidationError(viewId, 'Expected a validated reciprocal primitive.');
    const [from, to] = data.endpoints;
    return <ExerciseCard title="Find and use a primitive of the reciprocal">
        <p className="font-serif text-xl">f(x) = 1/x, x &gt; 0</p>
        <p className="font-serif text-xl"><IntegralNotation from={from} to={to}>(1/x)</IntegralNotation></p>
        <p>Find a primitive on the positive half-line. Check it by differentiating and use it to evaluate the displayed integral exactly.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>On x &gt; 0, the natural logarithm has derivative 1/x, so the primitives are F(x) = ln(x) + C.</p>
            <p className="font-serif text-xl">F′(x) = (ln(x))′ = 1/x.</p>
            <p>Evaluate the primitive at the upper limit and subtract its value at the lower limit. The two constants cancel.</p>
            <p className="font-serif text-xl">F({to}) − F({from}) = (ln({to}) + C) − (ln({from}) + C)
                {' = '}ln(<RationalCoefficient value={data.ratio} />).</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const ReciprocalLogPrimitive = withConfig(ReciprocalLogPrimitiveViewSchema, ReciprocalLogPrimitiveCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<ReciprocalLogPrimitive payload={payload} />);
};
