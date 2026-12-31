import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isArithmeticMethodPairProblem} from '../../../../types/problem-guards/arithmetic-method-pair.ts';
import type {ArithmeticMethod, ArithmeticMethodPairProblem, NumericalExpressionStructureNode} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {expressionEvaluationSteps, formatNumericalExpression} from '../operations-numerical-expression-helpers.ts';
import {type OperationsMethodComparisonViewConfig, OperationsMethodComparisonViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-method-comparison';
const format = (expression: NumericalExpressionStructureNode) => formatNumericalExpression(expression, 0);

const methodTitles: Record<ArithmeticMethod['kind'], string> = {
    'place-value-sums': 'Add by place value',
    'place-value-differences': 'Subtract by place value',
    'round-and-compensate': 'Round and compensate',
    'partial-products': 'Partial products',
    'partial-quotients': 'Partial quotients',
    'successive-division': 'Divide by each factor'
};

function methodReason(method: ArithmeticMethod, {operands: [left, right], operation}: ArithmeticMethodPairProblem): string {
    switch (method.kind) {
        case 'place-value-sums':
            return `The rewrites retain all parts of ${left} and ${right}. Reordering and grouping the tens together and the ones together leaves the total unchanged.`;
        case 'place-value-differences':
            return `Trading one ten for ten ones does not change ${left}. Subtracting the tens and ones of ${right} separately removes the same total.`;
        case 'partial-products':
            return `The two parts add to ${right}. Multiplying ${left} by each part and adding the products is the same as multiplying by their sum.`;
        case 'partial-quotients':
            return `Both parts of ${left} divide exactly into groups of ${right}. Combining the two group counts counts all the groups in ${left}.`;
        case 'successive-division':
            return `The two factors multiply to ${right}. Dividing ${left} by one factor and then the other divides it by their product.`;
        case 'round-and-compensate':
            if (operation === 'subtraction') {
                return `Subtracting the rounded number instead of ${right} removes too much from ${left}. Adding back the difference gives the original result.`;
            }
            if (operation === 'multiplication') {
                return `Rounding ${right} up adds one extra group of ${left}. Subtracting that group gives the original product.`;
            }
            return `Adding the rounded number instead of ${right} adds too much to ${left}. Subtracting the difference gives the original sum.`;
    }
}

export function OperationsMethodComparisonCore({payload}: {
    config: OperationsMethodComparisonViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'operation', 'operands', 'result', 'methods']);
    if (!isArithmeticMethodPairProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected two coherent methods for the same exact arithmetic calculation.');
    }

    const [left, right] = data.operands;
    const original = format({kind: 'operation', operation: data.operation, left: {kind: 'number', value: left}, right: {kind: 'number', value: right}});
    const [first, second] = data.methods;
    const orderedMethods = seed % 2 === 0 ? [first, second] : [second, first];
    const panels = orderedMethods.map((method, index) => ({
        method,
        name: index === 0 ? 'Method A' : 'Method B',
        steps: isSolutionView ? expressionEvaluationSteps(method.expression) : []
    }));
    const [a, b] = panels;

    return (
        <div className="w-[900px] max-w-full rounded-2xl bg-white p-6 font-sans text-slate-900">
            <div className="text-center font-mono text-3xl font-bold">{`${original} = ${data.result}`}</div>

            <div className="mt-4 grid grid-cols-2 gap-3" data-role="arithmetic-methods">
                {panels.map(({method, name, steps}) => (
                    <section className="rounded-xl border border-slate-200 bg-slate-50 p-4" key={method.kind}>
                        <h2 className="text-lg font-bold">{`${name} · ${methodTitles[method.kind]}`}</h2>
                        <h3 className="mt-3 text-sm font-semibold text-slate-700">Given rewrites</h3>
                        <ul className="mt-1 space-y-1 font-mono text-lg">
                            {method.rewrites.map((rewrite, index) => <li key={index}>{`${rewrite.value} = ${format(rewrite)}`}</li>)}
                        </ul>
                        <p className="mt-3 rounded-lg bg-white px-3 py-2 font-mono text-lg font-bold" data-role="method-calculation">
                            {`${format(method.expression)} = ${method.expression.value}`}
                        </p>
                        {isSolutionView && (
                            <div className="mt-3 space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-emerald-950" data-role="method-explanation">
                                <p>{methodReason(method, data)}</p>
                                <ol className="list-decimal space-y-1 pl-6 font-mono text-sm">
                                    {steps.map(({calculation}, index) => <li key={index}>{calculation}</li>)}
                                </ol>
                                <p className="font-semibold" data-role="calculation-count">{`${steps.length} calculations`}</p>
                            </div>
                        )}
                    </section>
                ))}
            </div>

            {isSolutionView ? (
                <p className="mt-4 rounded-lg border-2 border-emerald-500 bg-emerald-50 px-4 py-3 font-semibold text-emerald-950" data-role="method-choice">
                    {a.steps.length === b.steps.length ? 'Either method works equally well by this measure. Both need the same number of calculations.'
                        : `Choose ${a.steps.length < b.steps.length ? a.name : b.name} to use fewer calculations after the given rewrites.`}
                </p>
            ) : (
                <p className="mt-4 text-center text-lg font-semibold leading-relaxed">
                    Explain why both methods give the same result. Which method needs fewer calculations after the given rewrites? Justify your choice in words.
                </p>
            )}
        </div>
    );
}

export const OperationsMethodComparison = withConfig(OperationsMethodComparisonViewSchema, OperationsMethodComparisonCore);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<OperationsMethodComparison payload={payload} />);
        }
    };
}
