import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isAlgebraScoreContextProblem} from '../../../../types/problem-guards/algebra-score-context.ts';
import type {AlgebraicScalar} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {AlgebraExpression, algebraSymbol} from '../algebra-expression-format.tsx';
import {exactNumericValue} from '../numerical-power-expression-format.tsx';
import {AlgebraContextualExpressionRewriteViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'algebra-contextual-expression-rewrite';
const shownValue = (value: AlgebraicScalar) => exactNumericValue(value).replace(/^-/, '−');
const term = (value: AlgebraicScalar) => value.numerator < 0 || value.denominator !== 1 ? `(${shownValue(value)})` : shownValue(value);

export function AlgebraContextualExpressionRewriteCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isAlgebraScoreContextProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected one exact score expression and its collected equivalent.');
    const {domain, scoreContext, expressions, validIdentity} = data;
    const {adjustmentMultiplier: multiplier, preliminaryOffset: offset, scoreSymbolId} = scoreContext;
    const symbol = algebraSymbol(domain.symbols, scoreSymbolId);
    const variable = <i>{symbol}</i>;
    const source = expressions.find(expression => expression.expressionId === validIdentity.sourceExpressionId)!;
    const collected = expressions.find(expression => expression.expressionId === validIdentity.equivalentExpressionId)!;
    const offsetMagnitude = {numerator: Math.abs(offset.numerator), denominator: offset.denominator};
    const point = offsetMagnitude.numerator === offset.denominator ? 'point' : 'points';

    return (
        <main className="w-[700px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="text-xl">A player starts with {variable} points. To find the adjustment, {offset.numerator < 0 ? 'subtract' : 'add'} {shownValue(offsetMagnitude)} {point}
                {offset.numerator < 0 ? ' from' : ' to'} the starting score, then multiply by {shownValue(multiplier)}.</p>
            <p className="mt-3 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-xl font-bold" data-role="score-template">Final score = adjustment + {variable}</p>
            <p className="mt-3 text-lg font-semibold">Write the adjustment in terms of {variable}. Distribute the multiplier and collect like terms to rewrite the final score.</p>
            {isSolutionView && (
                <section className="mt-4 space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-950" aria-label="Equivalent forms of the final score">
                    <p className="text-lg">Replace the adjustment with its expression from the story.</p>
                    <p className="text-xl" data-role="completed-score"><AlgebraExpression node={source.root} symbols={domain.symbols} /></p>
                    <p className="text-lg">Distribute the multiplier to both terms inside the parentheses.</p>
                    <p className="text-xl" data-role="distributed-score">{term(multiplier)} × {variable} + {term(multiplier)} × {term(offset)} + {variable}</p>
                    <p className="text-lg">Combine the two terms in {variable} and multiply the two constants.</p>
                    <p className="text-2xl font-bold" data-role="collected-score"><AlgebraExpression node={collected.root} symbols={domain.symbols} /></p>
                </section>
            )}
        </main>
    );
}

const AlgebraContextualExpressionRewrite = withConfig(AlgebraContextualExpressionRewriteViewSchema, AlgebraContextualExpressionRewriteCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<AlgebraContextualExpressionRewrite payload={payload} />);
    };
}
