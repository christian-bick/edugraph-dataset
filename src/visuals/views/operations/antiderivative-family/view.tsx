import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {PrimitivePolynomial, requireElementaryPrimitive} from '../elementary-primitive-display.tsx';
import {Polynomial, signedInteger} from '../polynomial-operation-display.tsx';
import {AntiderivativeFamilyViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'antiderivative-family';

export function AntiderivativeFamilyCore({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = requireElementaryPrimitive(viewId, payload.problem.data);
    if (data.task !== 'family') throw new ViewValidationError(viewId, 'Expected a validated family primitive.');
    const [start, end] = data.interval;
    return <ExerciseCard title="Find the family of primitives">
        <p className="font-serif text-xl">f(x) = <Polynomial values={data.integrand} symbol="x" /></p>
        <p>Find all functions F with F′(x) = f(x) on [{signedInteger(start)}, {signedInteger(end)}].
            Include the arbitrary constant and check your result by differentiating.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>Raise each power by one and divide its coefficient by the new power. Then add an arbitrary real constant.</p>
            <p className="font-serif text-xl">F(x) = <PrimitivePolynomial values={data.primitive} /> + C, with C ∈ ℝ.</p>
            <p>Differentiating each term multiplies by its power and reduces that power by one. The derivative of C is zero.</p>
            <p className="font-serif text-xl">F′(x) = <Polynomial values={data.integrand} symbol="x" /> = f(x).</p>
            <p>Any two primitives differ by a constant on this interval because the derivative of their difference is zero throughout it.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const AntiderivativeFamily = withConfig(AntiderivativeFamilyViewSchema, AntiderivativeFamilyCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<AntiderivativeFamily payload={payload} />);
};
