import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRationalProblemCalculationProblem} from '../../../../types/problem-guards/rational-problem-calculation.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExactNumericExpression, exactNumericNotation} from '../numerical-power-expression-format.tsx';
import {rationalCalculationValueText} from '../rational-calculation-display.ts';
import {RationalFormChoiceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-form-choice';

export function RationalFormChoiceCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'calculation', 'conversion', 'factor', 'reference', 'adjustment']);
    if (!isRationalProblemCalculationProblem(data) || data.profile !== 'form') {
        throw new ViewValidationError(VIEW_ID, 'Expected a conversion and a linked multiplication and subtraction.');
    }

    const {conversion, factor, reference, adjustment, calculation} = data;
    const product = calculation.reductions.map(step => step.evidence)
        .find(evidence => evidence.kind === 'binary' && evidence.operation === 'multiplication')?.result;
    if (!product) throw new ViewValidationError(VIEW_ID, 'Expected the exact product as the first calculation result.');

    const percentage = conversion.kind === 'percentage';
    const original = percentage
        ? <span>{exactNumericNotation(conversion.original.notation)}%</span>
        : <ExactNumericExpression node={conversion.original} atomic />;
    const productText = rationalCalculationValueText(product);
    const tens = reference.value.denominator === 1 && reference.value.numerator % 10 === 0
        ? reference.value.numerator / 10 : null;

    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Choose a number form</h1>
        <p className="mt-4">{percentage ? 'Choose a fraction or decimal equal to the percent.'
            : 'Choose whether to use the fraction or its exact decimal form for the multiplication.'}
            {' '}Show the equivalence, explain your choice, and find the exact value.</p>
        <p className="mt-3 rounded-lg border border-slate-300 bg-white p-3 text-center text-2xl font-semibold"
            data-role="rational-form-original-expression">
            ({original} × <ExactNumericExpression node={reference} atomic />) − <ExactNumericExpression node={adjustment} atomic />
        </p>
        <p className="mt-3 flex flex-wrap items-center gap-2 text-xl" data-role="rational-form-conversion">
            {original} <span>=</span>
            {payload.isSolutionView
                ? <ExactNumericExpression node={factor} />
                : <span className="rounded border border-dashed border-slate-400 px-2 py-1 text-base">{percentage ? 'Fraction or decimal' : 'Equivalent multiplier'}</span>}
        </p>
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4">
            {percentage
                ? <p>{exactNumericNotation(conversion.original.notation)}% means {exactNumericNotation(conversion.original.notation)} out of 100.
                    {factor.notation.kind === 'fraction' && factor.notation.numerator === 1
                        ? ` Its fraction form takes one of ${factor.notation.denominator} equal parts, so the multiplication is one division.`
                        : ' Use that equivalent multiplier to find the product.'}</p>
                : <p>{tens === null
                    ? <>Using {exactNumericNotation(factor.notation)} gives an exact decimal product of {productText} for the subtraction.</>
                    : <>{rationalCalculationValueText(reference.value)} = {tens} × 10. With the decimal multiplier, multiply by {tens}
                        {' '}and move the decimal point one place to the right. The product is ready for the decimal subtraction.</>}</p>}
            <p data-role="rational-form-product">
                <ExactNumericExpression node={factor} atomic /> × <ExactNumericExpression node={reference} atomic /> = {productText}
            </p>
            <p className="font-semibold" data-role="rational-form-result">
                {productText} − <ExactNumericExpression node={adjustment} atomic /> = {rationalCalculationValueText(calculation.finalValue)}
            </p>
        </section>}
    </main>;
}

export const RationalFormChoice = withConfig(RationalFormChoiceViewSchema, RationalFormChoiceCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<RationalFormChoice payload={payload} />);
        }
    };
}
