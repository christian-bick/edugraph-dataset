import {createRoot} from 'react-dom/client';
import {formatStandardNumeral} from '../../../../lib/whole-number-notation.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isDenseArray, isRecord, isSafeInteger} from '../../../../types/problem-guards/values.ts';
import type {ArithmeticOperation, ScaledArithmeticFactProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {type OperationsScaledFactsViewConfig, OperationsScaledFactsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-scaled-facts';

const presentation = {
    addition: {symbol: '+', terms: ['First addend', 'Second addend', 'Sum'], compute: (a, b) => a + b},
    subtraction: {symbol: '−', terms: ['Starting number', 'Amount subtracted', 'Difference'], compute: (a, b) => a - b},
    multiplication: {symbol: '×', terms: ['First factor', 'Second factor', 'Product'], compute: (a, b) => a * b},
    division: {symbol: '÷', terms: ['Dividend', 'Divisor', 'Quotient'], compute: (a, b) => a / b}
} as const satisfies Record<ArithmeticOperation, {
    symbol: string;
    terms: readonly [string, string, string];
    compute: (left: number, right: number) => number;
}>;

const isPositiveInteger = (value: unknown): value is number => isSafeInteger(value) && value > 0;
const positivePair = (values: unknown): values is readonly [number, number] =>
    isDenseArray(values) && values.length === 2 && values.every(isPositiveInteger);

function isValidTransfer(data: ScaledArithmeticFactProblem): boolean {
    if (data.strategy !== 'scaled-fact-transfer' || !Object.hasOwn(presentation, data.operation)
        || !isRecord(data.knownFact) || !positivePair(data.knownFact.operands) || !positivePair(data.derivedOperands)
        || !isPositiveInteger(data.knownFact.result) || !isPositiveInteger(data.answer)
        || !isDenseArray(data.placeShifts) || data.placeShifts.length !== 3
        || !data.placeShifts.every(shift => Number.isInteger(shift) && shift >= 0 && shift <= 5)) return false;
    const [left, right, result] = data.placeShifts;
    const {compute} = presentation[data.operation];
    const before = [...data.knownFact.operands, data.knownFact.result];
    const after = [...data.derivedOperands, data.answer];
    return result > 0 && left === (data.operation === 'multiplication' ? 0 : result)
        && right === (data.operation === 'division' ? 0 : result)
        && compute(...data.knownFact.operands) === data.knownFact.result && compute(...data.derivedOperands) === data.answer
        && Math.max(...after) <= 1_000_000 && after.every((value, index) => value === before[index]! * 10 ** data.placeShifts[index]!);
}

const equation = ([left, right]: readonly [number, number], symbol: string, result: number | '?'): string =>
    `${formatStandardNumeral(left)} ${symbol} ${formatStandardNumeral(right)} = ${result === '?' ? result : formatStandardNumeral(result)}`;

export function ScaledFactsCore({payload}: {config: OperationsScaledFactsViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['strategy', 'operation', 'knownFact', 'derivedOperands', 'answer', 'placeShifts']);
    if (!isValidTransfer(data)) throw new ViewValidationError(VIEW_ID, 'Expected two correct same-operation facts linked by place value.');

    const {symbol, terms} = presentation[data.operation];
    const before = [...data.knownFact.operands, data.knownFact.result];
    const after = [...data.derivedOperands, data.answer];
    return (
        <main className="w-[840px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <section className="flex flex-wrap justify-between gap-4">
                <div className="grow rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <h2 className="text-base font-semibold">Basic fact</h2>
                    <p className="mt-1 text-2xl font-bold tabular-nums" data-role="basic-fact">{equation(data.knownFact.operands, symbol, data.knownFact.result)}</p>
                </div>
                <div className={`grow rounded-lg border p-4 ${isSolutionView
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-950' : 'border-blue-200 bg-blue-50'}`}>
                    <h2 className="text-base font-semibold">Related calculation</h2>
                    <p className="mt-1 text-2xl font-bold tabular-nums" data-role="related-fact">{equation(data.derivedOperands, symbol, isSolutionView ? data.answer : '?')}</p>
                </div>
            </section>
            {isSolutionView ? (
                <section className="mt-4 grid grid-cols-3 gap-3" aria-label="Place-value changes">
                    {terms.map((term, index) => (
                        <div key={term} data-role="term-change" className="rounded-lg border border-slate-200 p-3">
                            <h2 className="text-sm font-semibold">{term}</h2>
                            <p className="mt-1 text-lg font-bold tabular-nums">
                                {data.placeShifts[index] === 0
                                    ? `${formatStandardNumeral(after[index]!)} stays the same`
                                    : `${formatStandardNumeral(before[index]!)} × ${formatStandardNumeral(10 ** data.placeShifts[index]!)} = ${formatStandardNumeral(after[index]!)}`}
                            </p>
                        </div>
                    ))}
                </section>
            ) : <p className="mt-4 text-lg">Which terms change? Use the basic fact to find the missing result.</p>}
        </main>
    );
}

export const ScaledFacts = withConfig(OperationsScaledFactsViewSchema, ScaledFactsCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<ScaledFacts payload={payload} />);
    };
}
