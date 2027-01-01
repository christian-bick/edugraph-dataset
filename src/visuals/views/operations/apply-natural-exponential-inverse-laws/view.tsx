import type {ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isNaturalExponentialInverseProblem} from '../../../../types/problem-guards/natural-exponential-inverse.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {exactNumericValue} from '../numerical-power-expression-format.tsx';
import {ApplyNaturalExponentialInverseLawsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'apply-natural-exponential-inverse-laws';
const power = (exponent: ReactNode) => <span className="whitespace-nowrap">e<sup>{exponent}</sup></span>;
const log = (argument: ReactNode) => <span className="whitespace-nowrap">ln({argument})</span>;

export function ApplyNaturalExponentialInverseLawsCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isNaturalExponentialInverseProblem(data)) throw new ViewValidationError(id, 'The first composition requires a real exponent and the second requires a positive argument.');
    const t = exactNumericValue(data.logarithmAfterExponential).replace('-', '−');
    const u = exactNumericValue(data.exponentialAfterLogarithm);
    const first = log(power(t));
    const second = power(log(u));
    return <ExerciseCard title="Recover the inputs to ln and exp">
        <p>Simplify both expressions exactly. Explain why the logarithm is defined in each case and state the allowed real inputs for each composition.</p>
        <div className="grid gap-3 sm:grid-cols-2" data-role="natural-compositions">
            <p className="rounded-lg bg-slate-100 p-3 text-center font-serif text-2xl">
                {first}{!payload.isSolutionView && ' = _____'}
            </p>
            <p className="rounded-lg bg-slate-100 p-3 text-center font-serif text-2xl">
                {second}{!payload.isSolutionView && ' = _____'}
            </p>
        </div>
        {payload.isSolutionView && <WorkedAnswer>
            <div className="space-y-3" data-role="natural-composition-worked">
                <p><strong className="font-serif">{first} = {t}</strong>. The value {power(t)} is positive, so ln accepts it.
                    The logarithm returns the exponent that produced that positive value.</p>
                <p><strong className="font-serif">{second} = {u}</strong>. Since {u} is positive, its natural logarithm is a real number.
                    Raising e to that exponent gives the original positive input.</p>
                <p className="border-t border-emerald-200 pt-2" data-role="natural-composition-domains">
                    The exponential is defined for all real t and {power('t')} is always positive. Thus {log(power('t'))} = t.
                    For u &gt; 0, {power(log('u'))} = u because ln(u) exists exactly for positive real u.
                </p>
            </div>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const ApplyNaturalExponentialInverseLaws = withConfig(ApplyNaturalExponentialInverseLawsViewSchema, ApplyNaturalExponentialInverseLawsCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<ApplyNaturalExponentialInverseLaws payload={payload} />);
};
