import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {StandardMultiplicationProblem} from '../../../../types/problems.ts';
import {withConfig} from '../../withConfig.tsx';
import {columnUnit, sumEquation} from '../standard-column-calculations.tsx';
import {formatMultiplicationNumeral, partialRowDigits, validateStandardMultiplication} from '../standard-multiplication-helpers.ts';
import {AlgorithmWork} from '../standard-multiplication-work.tsx';
import {OperationsMultiplicationStandardAlgorithmExplanationViewSchema,
    type OperationsMultiplicationStandardAlgorithmExplanationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-multiplication-standard-algorithm-explanation';

function MultiplicationExplanation({data}: {data: StandardMultiplicationProblem}) {
    const carry = data.partialRows.flatMap(row => row.columns.map(step => ({row, step})))
        .find(({step}) => step.carryOut > 0);
    const shifted = data.partialRows.find(row => row.shiftPlaces > 0 && row.multiplierDigit > 0)!;
    const sum = data.sumColumns.find(column => column.carryOut > 0) ?? data.sumColumns[0]!;
    const visibleAddends = sum.addendDigits.filter((_digit, rowIndex) => {
        const row = partialRowDigits(data, rowIndex);
        return row[row.length - 1 - sum.placeIndex] !== null;
    });
    const total = data.partialRows.map(row => formatMultiplicationNumeral(row.alignedProduct)).join(' + ');
    const multiplierParts = data.partialRows.map(row => row.multiplierDigit * 10 ** row.shiftPlaces).join(' + ');

    return <section className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-emerald-950" data-role="multiplication-explanation">
        <h2 className="font-bold">Why the method works</h2>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
            <li>Start at the ones in each multiplication row. A carry moves to the next larger place, so that column needs the carry from its right.</li>
            {carry ? <li>In the {columnUnit(carry.row.shiftPlaces)} row, the {columnUnit(carry.row.shiftPlaces + carry.step.placeIndex)} column
                totals {carry.step.workingValue}. Write {carry.step.resultDigit} there and carry {carry.step.carryOut} to the
                {' '}{columnUnit(carry.row.shiftPlaces + carry.step.placeIndex + 1)} column. Each carried unit is worth ten of the current units.</li>
                : <li>Each multiplication column fits in one digit here, so no multiplication carry is needed.</li>}
            <li>The {shifted.multiplierDigit} in the {columnUnit(shifted.shiftPlaces)} place has value {shifted.multiplierDigit * 10 ** shifted.shiftPlaces}.
                Move its partial product {shifted.shiftPlaces} {shifted.shiftPlaces === 1 ? 'place' : 'places'} left, so
                {' '}{formatMultiplicationNumeral(shifted.unshiftedProduct)} × {10 ** shifted.shiftPlaces} = {formatMultiplicationNumeral(shifted.alignedProduct)}.</li>
            <li>Each row multiplies by one of the parts in {formatMultiplicationNumeral(data.multiplier)} = {multiplierParts}. The aligned columns add like units,
                such as {sumEquation(visibleAddends, sum.carryIn, sum.workingValue)} in the {columnUnit(sum.placeIndex)} column.
                {sum.carryOut > 0 && <> Write {sum.resultDigit} there and carry {sum.carryOut} to the {columnUnit(sum.placeIndex + 1)} column.</>}
                {' '}Together the rows give {total} = {formatMultiplicationNumeral(data.product)}.</li>
        </ol>
    </section>;
}

export function OperationsMultiplicationStandardAlgorithmExplanationCore({payload}: {
    config: OperationsMultiplicationStandardAlgorithmExplanationViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateStandardMultiplication(VIEW_ID, data);

    return <main className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-800 shadow-sm" style={{width: 780, maxWidth: '95vw'}}>
        <h1 className="mb-2 text-xl font-bold text-slate-900">Explain this written multiplication</h1>
        <p className="mb-4 text-sm text-slate-600">
            {formatMultiplicationNumeral(data.multiplicand)} × {formatMultiplicationNumeral(data.multiplier)} = {formatMultiplicationNumeral(data.product)}
        </p>
        <AlgorithmWork data={data} isSolutionView={true} neutralTotal />
        {isSolutionView ? <MultiplicationExplanation data={data} />
            : <p className="mt-4 text-sm leading-relaxed">Explain why each row starts with the ones, what any carries mean,
                why the partial rows shift, and why adding the aligned rows gives the product.</p>}
    </main>;
}

export const OperationsMultiplicationStandardAlgorithmExplanation = withConfig(
    OperationsMultiplicationStandardAlgorithmExplanationViewSchema, OperationsMultiplicationStandardAlgorithmExplanationCore
);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<OperationsMultiplicationStandardAlgorithmExplanation payload={payload} />);
    };
}
