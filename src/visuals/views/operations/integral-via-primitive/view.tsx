import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {PrimitivePolynomial, IntegralNotation, RationalCoefficient, requireElementaryPrimitive} from '../elementary-primitive-display.tsx';
import {Polynomial, signedInteger} from '../polynomial-operation-display.tsx';
import {IntegralViaPrimitiveViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'integral-via-primitive';

export function IntegralViaPrimitiveCore({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = requireElementaryPrimitive(viewId, payload.problem.data);
    if (data.task !== 'definite') throw new ViewValidationError(viewId, 'Expected a validated definite primitive.');
    const [from, to] = data.endpoints;
    const [lowerValue, upperValue] = data.values;
    return <ExerciseCard title="Evaluate a definite integral using a primitive">
        <p className="font-serif text-xl"><IntegralNotation from={from} to={to}>(<Polynomial values={data.integrand} symbol="x" />)</IntegralNotation></p>
        <p>Find a primitive and substitute both limits in their indicated order. Give the signed result and explain what happens to the arbitrary constant.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p className="font-serif text-xl">F(x) = <PrimitivePolynomial values={data.primitive} /> + C.</p>
            <p>The fundamental theorem gives the value at the upper limit minus the value at the lower limit.</p>
            <p className="font-serif text-xl">F({signedInteger(to)}) = <RationalCoefficient value={upperValue} /> + C</p>
            <p className="font-serif text-xl">F({signedInteger(from)}) = <RationalCoefficient value={lowerValue} /> + C</p>
            <p className="font-serif text-xl">F({signedInteger(to)}) − F({signedInteger(from)})
                {' = '}(<RationalCoefficient value={upperValue} /> + C) − (<RationalCoefficient value={lowerValue} /> + C)
                {' = '}<strong><RationalCoefficient value={data.integral} /></strong>.</p>
            <p>The same C appears in both endpoint values and cancels in their difference.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const IntegralViaPrimitive = withConfig(IntegralViaPrimitiveViewSchema, IntegralViaPrimitiveCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<IntegralViaPrimitive payload={payload} />);
};
