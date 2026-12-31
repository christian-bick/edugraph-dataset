import {createRoot} from 'react-dom/client';
import {type ArithmeticPropertyShortcutEvidence, propertyShortcutEvidence} from '../../../../types/arithmetic-property-shortcuts.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {ArithmeticPropertyProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {validateArithmeticProperty} from '../arithmetic-properties-helpers.ts';
import {PropertiesFrame} from '../arithmetic-properties-view.tsx';
import {type OperationsSimplifyByPropertyViewConfig, OperationsSimplifyByPropertyViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-simplify-by-property';

const instructions = {
    commutative: 'Which order makes the first calculation easier? Keep the parentheses in the same position.',
    associative: 'Which grouping makes the first calculation easier? Keep the numbers in the same order.',
    distributive: 'Which is easier to multiply, the whole sum or its parts separately?'
} as const;

function projectCalculation(data: ArithmeticPropertyProblem, evidence: ArithmeticPropertyShortcutEvidence) {
    const {num1, num2, num3} = data;
    if (data.propertyLaw === 'distributive') {
        const [left, right] = data.partialProducts;
        const reason = evidence.reason === 'single-digit-products'
            ? `The two products use single-digit multiplication facts. Then ${left} and ${right} add without carrying.`
            : 'Multiply the tens part using place value and the ones part using a multiplication fact. The two products add without carrying.';
        return {
            original: `${num1} × (${num2} + ${num3})`,
            rewrite: `(${num1} × ${num2}) + (${num1} × ${num3})`,
            reduced: `${left} + ${right}`,
            reason
        };
    }

    if (!('preferredOrder' in evidence)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a simpler order or grouping for these operands.');
    }
    const {preferredOrder, originalOrder} = evidence;
    const [first, second, remaining] = preferredOrder;
    const operands = [num1, num2, num3] as const;
    const symbol = data.operation === 'addition' ? '+' : '×';
    const pair = `${operands[first]} ${symbol} ${operands[second]}`;
    const intermediate = data.operation === 'addition'
        ? operands[first] + operands[second] : operands[first] * operands[second];
    const explanations = {
        'round-sum': `${pair} makes ${intermediate}, a multiple of ten. Then add the remaining number.`,
        double: `${pair} is a double. Combine that result, ${intermediate}, with the remaining addend.`,
        'power-of-ten-product': `${pair} makes ${intermediate}. Use place value to multiply by ${intermediate}.`
    };
    const reason = evidence.reason === 'fewer-digit-products'
        ? `This form uses ${evidence.preferredCount} digit products after skipping products by 0 or 1. The original form uses ${evidence.originalCount}.`
        : explanations[evidence.reason];

    if (data.propertyLaw === 'commutative') {
        const [originalFirst, originalSecond] = originalOrder;
        const common = first === originalFirst || first === originalSecond ? first : second;
        const changedFirstPair = common === originalFirst ? originalSecond : originalFirst;
        const changedSecondPair = common === first ? second : first;
        return {
            original: `(${operands[common]} ${symbol} ${operands[changedFirstPair]}) ${symbol} ${operands[changedSecondPair]}`,
            rewrite: `(${operands[common]} ${symbol} ${operands[changedSecondPair]}) ${symbol} ${operands[changedFirstPair]}`,
            reduced: `${intermediate} ${symbol} ${operands[remaining]}`,
            reason
        };
    }

    const grouped = (firstPairIndex: number) => firstPairIndex === 0
        ? `(${num1} ${symbol} ${num2}) ${symbol} ${num3}`
        : `${num1} ${symbol} (${num2} ${symbol} ${num3})`;
    return {
        original: grouped(originalOrder[0]),
        rewrite: grouped(first),
        reduced: first === 0 ? `${intermediate} ${symbol} ${num3}` : `${num1} ${symbol} ${intermediate}`,
        reason
    };
}

interface CoreProps {
    config: OperationsSimplifyByPropertyViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}

export function OperationsSimplifyByPropertyCore({payload}: CoreProps) {
    const {problem: {data}, isSolutionView} = payload;
    validateArithmeticProperty(data, VIEW_ID);
    const evidence = propertyShortcutEvidence(data);
    if (!evidence) throw new ViewValidationError(VIEW_ID, 'These operands must support a simpler equivalent calculation.');
    const {original, rewrite, reduced, reason} = projectCalculation(data, evidence);
    return (
        <PropertiesFrame>
            <h1 className="text-center font-sans text-xl font-bold leading-relaxed text-slate-800">
                {instructions[data.propertyLaw]}
            </h1>
            <p className="mt-1 text-center font-sans text-base text-slate-700">Write an equivalent expression and find its value.</p>
            <div className="mt-5 grid w-full max-w-[500px] gap-3 rounded-xl bg-slate-50 p-5 font-mono text-2xl font-bold text-slate-800">
                <div data-role="original-expression">{original}</div>
                <div className="flex items-center gap-3">
                    <span>=</span>
                    {isSolutionView
                        ? <span data-role="easier-expression">{rewrite}</span>
                        : <span className="h-8 w-64 border-b-2 border-slate-400" aria-label="Equivalent expression blank" />}
                </div>
                <div className="flex items-center gap-3">
                    <span>=</span>
                    {isSolutionView
                        ? <span data-role="worked-result">{reduced} = {data.answer}</span>
                        : <span className="h-8 w-24 border-b-2 border-slate-400" aria-label="Result blank" />}
                </div>
            </div>
            {isSolutionView && (
                <p className="mt-4 max-w-[500px] rounded-lg bg-emerald-50 p-3 font-sans text-base leading-relaxed text-emerald-900">
                    {reason}
                </p>
            )}
        </PropertiesFrame>
    );
}

export const OperationsSimplifyByProperty = withConfig(OperationsSimplifyByPropertyViewSchema, OperationsSimplifyByPropertyCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<OperationsSimplifyByProperty payload={payload} />);
    };
}
