import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isMultistepPercentProblem} from '../../../../types/problem-guards/multistep-percent.ts';
import type {RatioRational} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {percentRationalText} from '../percent-quantity-presentation.ts';
import {SimpleInterestExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'simple-interest-explanation';
const amount = (quantity: RatioRational) => 100 % quantity.denominator === 0
    ? (quantity.numerator / quantity.denominator).toFixed(2).replace(/\.00$/, '') : percentRationalText(quantity);

export function SimpleInterestExplanationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isMultistepPercentProblem(data) || data.kind !== 'simple-interest') {
        throw new ViewValidationError(VIEW_ID, 'Expected one fixed starting principal and consistent simple interest.');
    }
    const {annual, years, totalInterest} = data;

    return (
        <main className="w-[680px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-xl leading-relaxed">
                An account starts with {amount(annual.base)} dollars and earns {amount(annual.percent)}% simple interest each year for {years} years. The account receives only the interest during that term.
            </p>
            <p className="mt-4 text-lg font-semibold">How much interest does the account earn in all? Explain why it earns the same amount of interest each year.</p>
            {isSolutionView && (
                <section className="mt-4 space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-lg text-emerald-950" aria-label="Interest calculation and explanation">
                    <p>{amount(annual.percent)}% of {amount(annual.base)} dollars = <strong>{amount(annual.amount)} dollars per year</strong>.</p>
                    <p>Each year’s interest uses the original {amount(annual.base)} dollars at the same rate, so the annual amount stays fixed.</p>
                    <p data-role="total-interest" className="text-xl font-bold">{years} × {amount(annual.amount)} dollars = {amount(totalInterest)} dollars in total interest.</p>
                </section>
            )}
        </main>
    );
}

const SimpleInterestExplanation = withConfig(SimpleInterestExplanationViewSchema, SimpleInterestExplanationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<SimpleInterestExplanation payload={payload} />);
    };
}
