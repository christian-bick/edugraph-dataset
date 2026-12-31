import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isDenseArray, isRecord, isSafeInteger} from '../../../../types/problem-guards/values.ts';
import type {DividendPartitioningProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {type OperationsDividendPartitionExplanationViewConfig, OperationsDividendPartitionExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-dividend-partition-explanation';
const numberFormatter = new Intl.NumberFormat('en-US');
const numeral = (value: number) => numberFormatter.format(value);
const isPositiveInteger = (value: unknown): value is number => isSafeInteger(value) && value > 0;

function isDividendPartitioning(data: DividendPartitioningProblem): boolean {
    const {dividend, divisor, quotient, parts} = data;
    if (data.kind !== 'dividend-partitioning' || !isPositiveInteger(dividend) || !isPositiveInteger(divisor)
        || !isPositiveInteger(quotient) || dividend !== divisor * quotient || !isDenseArray(parts) || parts.length !== 2) {
        return false;
    }
    return parts.every(part => isRecord(part) && isPositiveInteger(part.dividend) && isPositiveInteger(part.quotient)
        && part.dividend === divisor * part.quotient)
        && parts[0].dividend + parts[1].dividend === dividend && parts[0].quotient + parts[1].quotient === quotient;
}

const equation = (dividend: number, divisor: number, quotient: number) => `${numeral(dividend)} ÷ ${numeral(divisor)} = ${numeral(quotient)}`;

export function OperationsDividendPartitionExplanationCore({payload}: {
    config: OperationsDividendPartitionExplanationViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'dividend', 'divisor', 'quotient', 'parts']);
    if (!isDividendPartitioning(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected two positive exact parts that use the same divisor and recombine to the full division.');
    }

    const {dividend, divisor, quotient, parts: [first, second]} = data;
    return (
        <div className="w-[700px] rounded-2xl bg-white p-7 font-sans text-slate-900">
            <div className="text-center font-mono text-3xl font-bold">{equation(dividend, divisor, quotient)}</div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-center font-mono text-xl font-bold">
                    {`${numeral(dividend)} = `}
                    <span className="text-indigo-900">{numeral(first.dividend)}</span>
                    {' + '}
                    <span className="text-amber-900">{numeral(second.dividend)}</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-center font-mono text-xl font-bold">
                    <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-indigo-900">{equation(first.dividend, divisor, first.quotient)}</div>
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900">{equation(second.dividend, divisor, second.quotient)}</div>
                </div>
            </div>

            {isSolutionView ? (
                <div className="mt-4 rounded-lg border-2 border-emerald-500 bg-emerald-50 px-5 py-4 text-emerald-950">
                    <p className="text-base leading-relaxed">
                        {`Each part divides exactly into groups of ${numeral(divisor)}. Both parts together make the original dividend, ` +
                            'so combining their groups counts every group in the full division without any leftovers.'}
                    </p>
                    <div className="mt-2 text-center font-mono text-xl font-bold" data-role="quotient-recombination">
                        {`${numeral(first.quotient)} + ${numeral(second.quotient)} = ${numeral(quotient)}`}
                    </div>
                </div>
            ) : (
                <p className="mt-4 px-2 text-center text-lg font-semibold leading-relaxed">
                    Explain in words why adding the two partial quotients gives the quotient of the original division.
                </p>
            )}
        </div>
    );
}

export const OperationsDividendPartitionExplanation = withConfig(
    OperationsDividendPartitionExplanationViewSchema, OperationsDividendPartitionExplanationCore
);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<OperationsDividendPartitionExplanation payload={payload} />);
        }
    };
}
