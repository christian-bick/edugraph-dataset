import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isTwoStepEquationProblem} from '../../../../types/problem-guards/algebra-two-step-equation.ts';
import type {AlgebraicScalar} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {StatementRelation} from '../algebra-statement-format.tsx';
import {ExactNumericExpression, exactNumericNotation, exactNumericValue} from '../numerical-power-expression-format.tsx';
import {EquationWorkLine, TwoStepStory, twoStepInverses, twoStepQuantity, twoStepUndoInstruction} from '../two-step-equation-work.tsx';
import {AlgebraArithmeticMethodComparisonViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'algebra-arithmetic-method-comparison';
const atom = (value: AlgebraicScalar) => value.numerator < 0 || value.denominator !== 1 ? `(${exactNumericValue(value)})` : exactNumericValue(value);

export function AlgebraArithmeticMethodComparisonCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'twoStep', 'statement', 'solutionWitness', 'variable']);
    if (!isTwoStepEquationProblem(data) || !data.twoStep.story) {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact contextual problem with two worked solution methods.');
    }
    const {original, form, arithmetic, originalCheck} = data.twoStep;
    const inverses = twoStepInverses(data);
    const operations = arithmetic.reductions.flatMap(({evidence}) => evidence.kind === 'binary' ? [evidence] : []);
    const quantity = twoStepQuantity(data);

    return <main className="w-[920px] max-w-[96vw] space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Compare two solution methods</h1>
        <TwoStepStory data={data} ask={false} />
        <p>Let <i>{data.variable.symbol}</i> be {quantity.meaning}, measured in {quantity.unit}.</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" data-role="two-step-methods">
            <section className="rounded-xl border border-slate-300 bg-white p-4" data-role="worked-algebra-method">
                <h2 className="font-semibold">Algebra</h2>
                <EquationWorkLine><StatementRelation statement={original} variable={data.variable} /></EquationWorkLine>
                <ol className="list-decimal space-y-1 border-t border-slate-200 pl-6">
                    {inverses.map((step, index) => <li key={index} data-role="algebra-method-step"><EquationWorkLine>
                        <StatementRelation statement={step.after} variable={data.variable} />
                    </EquationWorkLine></li>)}
                </ol>
            </section>
            <section className="rounded-xl border border-slate-300 bg-white p-4" data-role="worked-arithmetic-method">
                <h2 className="font-semibold">Arithmetic</h2>
                <EquationWorkLine><ExactNumericExpression node={arithmetic.expression} /></EquationWorkLine>
                <ol className="list-decimal space-y-1 border-t border-slate-200 pl-6">
                    {operations.map((operation, index) => <li key={index} data-role="arithmetic-method-step"><EquationWorkLine>
                        {atom(operation.operands[0])} {operation.operation === 'subtraction' ? '−' : '÷'} {atom(operation.operands[1])} = {exactNumericValue(operation.result)}
                    </EquationWorkLine></li>)}
                </ol>
            </section>
        </div>
        {!payload.isSolutionView ? <p>Which arithmetic operation corresponds to each algebra step? Explain why the two methods use those operations in that order.</p>
            : <section className="space-y-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900" data-role="method-correspondence">
                <h2 className="font-semibold">How the steps match</h2>
                <ol className="list-decimal space-y-1 pl-6">
                    {inverses.map((step, index) => <li key={index}>{twoStepUndoInstruction(step)} The arithmetic applies the same operation to the running total.</li>)}
                </ol>
                <p>{form === 'scaled-then-added'
                    ? 'The flat fee was added after the distance was multiplied by the rate. Remove the fee before dividing by the rate.'
                    : 'The fee is inside the parentheses, and the number of tickets multiplies the whole group. Divide first to recover the price per ticket, then subtract the fee.'}</p>
                <p>Both methods give {exactNumericNotation(originalCheck.binding.notation)} {quantity.unit}.</p>
            </section>}
    </main>;
}

export const AlgebraArithmeticMethodComparison = withConfig(AlgebraArithmeticMethodComparisonViewSchema, AlgebraArithmeticMethodComparisonCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AlgebraArithmeticMethodComparison payload={payload} />);
    };
}
