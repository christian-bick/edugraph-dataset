import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {standard} from '../complex-number-tasks.tsx';
import {ComplexConjugateCalculationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'complex-conjugate-calculation'>;
const fraction = (n: number, d: number) => {
    let a = Math.abs(n), b = d;
    while (b !== 0) [a, b] = [b, a % b];
    return d / a === 1 ? String(n / a) : `${n / a}/${d / a}`;
};

function ComplexConjugateCalculation({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    const {operation, number, conjugate, dividend, adjustedDividend, modulusSquared} = data;
    const base = standard(number);
    const mirrored = standard(conjugate);
    const title = operation === 'modulus' ? 'Find the modulus using a conjugate'
        : operation === 'quotient' ? 'Find the quotient using a conjugate' : 'Find the complex conjugate';
    const real = fraction(adjustedDividend.real, modulusSquared || 1);
    const imaginary = fraction(Math.abs(adjustedDividend.imaginary), modulusSquared || 1);
    const squareRoot = Number.isInteger(Math.sqrt(modulusSquared))
        ? `√${modulusSquared} = ${Math.sqrt(modulusSquared)}` : `√${modulusSquared}`;
    return <ExerciseCard title={title}>
        {operation === 'quotient' ? <p>Divide ({standard(dividend)}) by ({base}).
            Use the denominator’s conjugate and write the result in standard form.</p>
            : <p>Let z = {base}. {operation === 'modulus' ? 'Find the conjugate, then use it to calculate |z|.' : 'Write the conjugate of z.'}</p>}
        {payload.isSolutionView && <WorkedAnswer>
            <p>The conjugate of {base} is {mirrored}. The real part stays fixed and the imaginary coefficient changes sign.</p>
            {operation === 'modulus' && <>
                <p>({base})({mirrored}) = ({number.real})² + ({number.imaginary})² = {modulusSquared}.</p>
                <p>The modulus is the nonnegative square root, |z| = {squareRoot}.</p>
            </>}
            {operation === 'quotient' && <>
                <p>Multiply both numerator and denominator by ({mirrored}). The numerator becomes
                    {' '}{standard(adjustedDividend)}, and the denominator becomes ({base})({mirrored}) = {modulusSquared}.</p>
                <p>Divide each component by {modulusSquared}. The quotient is {real}
                    {' '}{adjustedDividend.imaginary < 0 ? '−' : '+'} {imaginary}i.</p>
            </>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(ComplexConjugateCalculationViewSchema, ComplexConjugateCalculation);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
