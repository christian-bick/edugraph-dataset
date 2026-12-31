import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isArithmeticAdaptiveStrategyProblem} from '../../../../types/problem-guards/arithmetic-adaptive-strategy.ts';
import type {ArithmeticAdaptiveStrategyKind, ArithmeticAdaptiveStrategyProblem, ArithmeticOperation,
    NumericalExpressionNode} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {expressionEvaluationSteps, formatNumericalExpression} from '../operations-numerical-expression-helpers.ts';
import {type OperationsAdaptiveStrategyViewConfig, OperationsAdaptiveStrategyViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-adaptive-strategy';

const symbols = {addition: '+', subtraction: '−', multiplication: '×', division: '÷'} as const satisfies Record<ArithmeticOperation, string>;

const strategyTitles = {
    'complete-ten': 'Make the next ten',
    'add-by-compensation': 'Round and compensate',
    'subtract-by-counting-up': 'Count up to find the difference',
    'subtract-by-equal-adjustment': 'Adjust both numbers equally',
    'multiply-by-distribution': 'Split one factor',
    'multiply-by-doubling-and-halving': 'Double one factor and halve the other',
    'divide-by-splitting': 'Split the dividend',
    'divide-by-scaling': 'Scale down both numbers'
} as const satisfies Record<ArithmeticAdaptiveStrategyKind, string>;

type BinaryRewrite = Extract<NumericalExpressionNode, {kind: 'operation'}>;

function strategyReason({strategy, operands: [left, right]}: ArithmeticAdaptiveStrategyProblem, rewrite: BinaryRewrite): string {
    switch (strategy) {
        case 'complete-ten':
            return `Use part of ${right} to bring ${left} up to ${rewrite.left.value}. Then add the rest of ${right} to keep the total the same.`;
        case 'add-by-compensation':
            return `${right} is only ${rewrite.right.value} away from the next ten. Add the round number and then subtract the extra ${rewrite.right.value}.`;
        case 'subtract-by-counting-up':
            return `Start at ${right}, jump ${rewrite.left.value} to the next ten, and then jump to ${left}. The two jumps add to the difference.`;
        case 'subtract-by-equal-adjustment':
            return `Make ${right} into the easier number ${rewrite.right.value}. Add the same amount to ${left} so the difference stays the same.`;
        case 'multiply-by-distribution':
            return `Split ${left} into tens and ones. Multiply each part by ${right} and add the two products.`;
        case 'multiply-by-doubling-and-halving':
            return `Doubling ${left} gives ${rewrite.left.value}. Because ${right} is even, halve it to ${rewrite.right.value} to keep the product the same.`;
        case 'divide-by-splitting':
            return `Split ${left} into two multiples of ${right}. One part gives ${rewrite.left.value} groups. Add the groups from the two parts.`;
        case 'divide-by-scaling':
            return `Both ${left} and ${right} have a common factor. Divide both by that factor to make the divisor ${rewrite.right.value} without changing the quotient.`;
    }
}

export function OperationsAdaptiveStrategyCore({payload}: {
    config: OperationsAdaptiveStrategyViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'operation', 'operands', 'result', 'strategy', 'rewrite']);
    if (!isArithmeticAdaptiveStrategyProblem(data) || data.rewrite.kind !== 'operation') {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact arithmetic calculation and its checked equivalent rewrite.');
    }

    const [left, right] = data.operands;
    const original = `${left} ${symbols[data.operation]} ${right}`;

    return (
        <main className="w-[680px] max-w-full space-y-4 rounded-2xl bg-white p-6 font-sans text-slate-900">
            <p className="rounded-xl bg-slate-100 p-4 text-center font-mono text-3xl font-bold" data-role="original-calculation">
                {original} = {isSolutionView ? data.result : '?'}
            </p>
            {isSolutionView ? (
                <section className="space-y-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950" data-role="adaptive-strategy-work">
                    <h2 className="font-bold">{strategyTitles[data.strategy]}</h2>
                    <p className="text-sm leading-relaxed">{strategyReason(data, data.rewrite)}</p>
                    <p className="font-mono text-lg font-bold" data-role="equivalent-calculation">
                        {original} = {formatNumericalExpression(data.rewrite, 0)}
                    </p>
                    <ol className="list-decimal space-y-1 pl-5 font-mono text-base">
                        {expressionEvaluationSteps(data.rewrite).map(({calculation}, index) => (
                            <li key={index} data-role="strategy-step">{calculation}</li>
                        ))}
                    </ol>
                </section>
            ) : (
                <p className="text-center text-lg font-semibold">Choose a shortcut that fits these numbers. Rewrite the calculation, show your steps, and find the result.</p>
            )}
        </main>
    );
}

export const OperationsAdaptiveStrategy = withConfig(OperationsAdaptiveStrategyViewSchema, OperationsAdaptiveStrategyCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<OperationsAdaptiveStrategy payload={payload} />);
    };
}
