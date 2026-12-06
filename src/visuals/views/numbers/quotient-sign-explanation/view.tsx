import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isIntegerQuotientRelationProblem} from '../../../../types/problem-guards/integer-quotient-relations.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {QuotientFraction, quotientValueText} from '../quotient-fraction.tsx';
import {QuotientSignExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'quotient-sign-explanation';

export function QuotientSignExplanationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'relation', 'dividend', 'divisor', 'positiveQuotient', 'negativeQuotient']);
    if (!isIntegerQuotientRelationProblem(data) || data.relation !== 'relocate-sign') {
        throw new ViewValidationError(VIEW_ID, 'Expected nonzero integer operands and exact opposite quotient values.');
    }

    const {dividend, divisor, positiveQuotient, negativeQuotient} = data;
    const negativeDividend = `−${dividend}`;
    const negativeDivisor = `−${divisor}`;
    const outside = <QuotientFraction numerator={dividend} denominator={divisor} outsideMinus />;
    const top = <QuotientFraction numerator={negativeDividend} denominator={divisor} />;
    const bottom = <QuotientFraction numerator={dividend} denominator={negativeDivisor} />;
    const both = <QuotientFraction numerator={negativeDividend} denominator={negativeDivisor} />;

    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Compare the quotients</h1>
        <p className="mt-4">Rewrite A, B, and C to show whether they have the same value. Explain why your rewrites preserve the value.
            How does D compare?</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[outside, top, bottom, both].map((fraction, index) => <div key={index}
                className="flex items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white p-3 text-xl"
                data-role="quotient-sign-given">
                <span className="font-semibold">{'ABCD'[index]}.</span>{fraction}
            </div>)}
        </div>
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4">
            <p>A takes the opposite of the positive quotient. The divisor times that opposite gives the negative dividend shown in B,
                so B has the same value as A.</p>
            <p>For C, multiply the numerator and denominator by −1. Multiplying both by the same nonzero number keeps the value unchanged.</p>
            <p className="flex flex-wrap items-center gap-2 text-xl" data-role="quotient-relocate-denominator">
                {bottom} <span>=</span> <QuotientFraction numerator={`${dividend} × (−1)`} denominator={`(${negativeDivisor}) × (−1)`} />
                <span>=</span> {top}
            </p>
            <p className="flex flex-wrap items-center gap-2 text-xl" data-role="quotient-single-negative">
                {outside} <span>=</span> {top} <span>=</span> {bottom} <span>=</span> <strong>{quotientValueText(negativeQuotient)}</strong>
            </p>
            <p>In D, multiplying the numerator and denominator by −1 makes both positive. The quotient is positive.</p>
            <p className="flex flex-wrap items-center gap-2 text-xl" data-role="quotient-double-negative">
                {both} <span>=</span> <QuotientFraction numerator={dividend} denominator={divisor} />
                <span>=</span> <strong>{quotientValueText(positiveQuotient)}</strong>
            </p>
        </section>}
    </main>;
}

export const QuotientSignExplanation = withConfig(QuotientSignExplanationViewSchema, QuotientSignExplanationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<QuotientSignExplanation payload={payload} />);
        }
    };
}
