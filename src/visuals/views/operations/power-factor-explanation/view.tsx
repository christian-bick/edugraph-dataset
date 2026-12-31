import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isNumericalPowerExpressionProblem} from '../../../../types/problem-guards/numerical-power.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExactNumericExpression, exactNumericValue} from '../numerical-power-expression-format.tsx';
import {PowerFactorExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'power-factor-explanation';

export function PowerFactorExplanationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isNumericalPowerExpressionProblem(data) || data.expression.kind !== 'power' || data.expression.base.kind !== 'number') {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact power of a number.');
    }
    const [fact] = data.powerFacts;
    if (fact.kind !== 'positive-exponent' || fact.exponent < 2 || fact.baseValue.denominator !== 1 || fact.baseValue.numerator < 2) {
        throw new ViewValidationError(VIEW_ID, 'Expected equal factors for a nontrivial positive integer base.');
    }
    const base = exactNumericValue(fact.baseValue);

    return <main className="w-[660px] max-w-full space-y-4 rounded-lg border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Write a power as equal factors</h1>
        <div className="flex flex-wrap items-baseline gap-2 rounded-lg bg-slate-100 p-4 text-3xl">
            <ExactNumericExpression node={data.expression} />
            {isSolutionView && <><span>=</span><span className="break-words" data-role="equal-factors">
                {fact.factors.map(exactNumericValue).join(' × ')}
            </span></>}
        </div>
        {isSolutionView ? <p data-role="factor-explanation">
            The base {base} is the factor that repeats. The exponent {fact.exponent} tells you to use {fact.exponent} copies of that factor.
        </p> : <p>Write the product without an exponent. Explain which number repeats and how many copies of it you use.</p>}
    </main>;
}

const PowerFactorExplanation = withConfig(PowerFactorExplanationViewSchema, PowerFactorExplanationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<PowerFactorExplanation payload={payload} />);
    };
}
