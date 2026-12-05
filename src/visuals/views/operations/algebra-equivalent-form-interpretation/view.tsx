import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isAlgebraScoreContextProblem} from '../../../../types/problem-guards/algebra-score-context.ts';
import type {AlgebraicScalar} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {AlgebraExpression, algebraSymbol} from '../algebra-expression-format.tsx';
import {exactNumericValue} from '../numerical-power-expression-format.tsx';
import {AlgebraEquivalentFormInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'algebra-equivalent-form-interpretation';
const zero = {numerator: 0, denominator: 1};
const scoreText = (value: AlgebraicScalar) => exactNumericValue(value).replace(/^-/, '−');
const pointUnit = (value: AlgebraicScalar) => Math.abs(value.numerator) === value.denominator ? 'point' : 'points';
const points = (magnitude: AlgebraicScalar) =>
    `${scoreText(magnitude).replace(/^−/, '')} ${pointUnit(magnitude)}`;

function offsetRule(offset: AlgebraicScalar): string {
    if (offset.numerator > 0) return `add ${points(offset)} to the starting score`;
    if (offset.numerator < 0) return `subtract ${points(offset)} from the starting score`;
    return 'use the starting score as it is';
}

function ScoreInterpretation({coefficient, constant}: {coefficient: AlgebraicScalar; constant: AlgebraicScalar}) {
    return <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4">
        <p data-role="score-form-coefficient">
            <strong>Score multiplier {scoreText(coefficient)}.</strong>{' '}
            {coefficient.numerator === 0
                ? 'Changing the starting score does not change the final score. The adjustment cancels the effect of the starting score.'
                : <>Each 1-point increase in the starting score {coefficient.numerator > 0 ? 'raises' : 'lowers'} the final score by {points(coefficient)}.
                    The multiplier accounts for the starting score and any change due to the adjustment.</>}
        </p>
        <p data-role="score-form-constant">
            <strong>Fixed amount {scoreText(constant)}.</strong>{' '}
            {constant.numerator === 0
                ? 'There is no fixed bonus or deduction. A starting score of 0 points gives a final score of 0 points.'
                : <>Scaling the offset gives a fixed {constant.numerator > 0 ? 'bonus' : 'deduction'} of {points(constant)}.
                    A starting score of 0 points gives a final score of {scoreText(constant)} {pointUnit(constant)}.</>}
        </p>
    </section>;
}

export function AlgebraEquivalentFormInterpretationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'domain', 'expressions', 'validIdentity', 'scoreContext']);
    if (!isAlgebraScoreContextProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a score-adjustment story that agrees with the exact source expression.');
    }

    const {domain, expressions, scoreContext, validIdentity} = data;
    const {scoreSymbolId, adjustmentMultiplier, preliminaryOffset} = scoreContext;
    const symbol = algebraSymbol(domain.symbols, scoreSymbolId);
    const source = expressions.find(expression => expression.expressionId === validIdentity.sourceExpressionId)!;
    const equivalent = expressions.find(expression => expression.expressionId === validIdentity.equivalentExpressionId)!;
    const {coefficients, constant} = validIdentity.universalProof.commonNormalForm;
    const coefficient = coefficients.find(term => term.symbolId === scoreSymbolId)?.coefficient ?? zero;

    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Interpret the two forms</h1>
        <p className="mt-4" data-role="score-form-story">A player starts the final round with <i>{symbol}</i> points.
            To work out the round’s adjustment, {offsetRule(preliminaryOffset)}, then multiply that amount by {scoreText(adjustmentMultiplier)}.
            Add the adjustment to the starting score to find the final score.</p>
        <div className="mt-4 flex flex-wrap items-baseline justify-center gap-3 rounded-lg border border-slate-300 bg-white p-3 text-2xl"
            data-role="score-form-identity">
            <span data-role="score-form-first"><AlgebraExpression node={source.root} symbols={domain.symbols} /></span>
            <span aria-label="equals">=</span>
            <span data-role="score-form-second"><AlgebraExpression node={equivalent.root} symbols={domain.symbols} /></span>
        </div>
        <p className="mt-4">What do the multiplier of <i>{symbol}</i> and the fixed amount in the second form tell you about the final score?
            If either part is missing, explain what that means.</p>
        {payload.isSolutionView && <ScoreInterpretation coefficient={coefficient} constant={constant} />}
    </main>;
}

export const AlgebraEquivalentFormInterpretation = withConfig(AlgebraEquivalentFormInterpretationViewSchema, AlgebraEquivalentFormInterpretationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<AlgebraEquivalentFormInterpretation payload={payload} />);
        }
    };
}
