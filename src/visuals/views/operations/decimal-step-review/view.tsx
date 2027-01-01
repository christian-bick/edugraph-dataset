import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {DecimalAlgorithmTraceProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {DecimalStepReviewViewSchema, type DecimalStepReviewViewConfig} from './spec.ts';
import {isDecimalAlgorithmTraceProblem} from './validation.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'decimal-step-review';
const places: Record<number, string> = {
    [-1]: 'Tenths', [-2]: 'Hundredths', [-3]: 'Thousandths', [-4]: 'Ten-thousandths',
    0: 'Ones', 1: 'Tens', 2: 'Hundreds', 3: 'Thousands'
};
const placeName = (exponent: number) => places[exponent] ?? `10 to the power ${exponent}`;
const cell = 'border border-slate-300 px-2 py-1 text-center';

type ColumnReview = Extract<DecimalAlgorithmTraceProblem, {operation: 'addition' | 'subtraction'}>;
type ProductReview = Extract<DecimalAlgorithmTraceProblem, {operation: 'multiplication'}>;
type QuotientReview = Extract<DecimalAlgorithmTraceProblem, {operation: 'division'}>;

function ColumnReviewWork({data, solved}: {data: ColumnReview; solved: boolean}) {
    const {work, droppedRegroupAt, proposedColumns, proposedNumeral} = data;
    const addition = data.operation === 'addition';
    const order = [...proposedColumns].reverse();
    const regroupLabel = addition ? 'Carry to the left' : 'Taken from the place on the left';
    const rows: readonly (readonly [string, readonly number[]])[] = [
        ['Top digit', order.map(column => column.topDigit)],
        ['Bottom digit', order.map(column => column.bottomDigit)],
        [addition ? 'Carry from the right' : 'Taken by the place on the right', order.map(column => column.regroupIn)],
        [addition ? 'Column sum' : 'Top digit after regrouping', order.map(column => column.workingValue)],
        ['Digit written', order.map(column => column.resultDigit)],
        [regroupLabel, order.map(column => column.regroupOut)]
    ];
    return <>
        <p>Written calculation for <strong>{work.top.numeral} {addition ? '+' : '−'} {work.bottom.numeral}</strong>.
            The numbers are aligned at the decimal point. Follow the proposed work from right to left.</p>
        <table className="w-full border-collapse text-base" aria-label="Written decimal columns">
            <thead className="bg-slate-100"><tr><th className={cell}>Place</th>
                {order.map(column => <th key={column.placeExponent} className={cell}>{placeName(column.placeExponent)}</th>)}</tr></thead>
            <tbody>{rows.map(([label, values]) => <tr key={label}>
                <th scope="row" className={`${cell} text-left font-medium`}>{label}</th>
                {values.map((value, index) => <td key={index}
                    className={`${cell} ${solved && order[index]!.placeExponent === droppedRegroupAt
                        && label === regroupLabel ? 'bg-amber-100 font-bold' : ''}`}>{value}</td>)}
            </tr>)}</tbody>
        </table>
        <p>Proposed result <strong>{proposedNumeral}</strong></p>
        {solved && <WorkedAnswer>
            {droppedRegroupAt === null
                ? <p><strong>All steps are valid.</strong> The decimal points line up, so each column uses the same unit.
                    {addition ? ' A carry replaces ten units in one place with one in the next place to the left.'
                        : ' An exchange replaces one unit in the place on the left with ten units in the current place.'}
                    The digits give {work.result.numeral}.</p>
                : <><p><strong>First error in the {placeName(droppedRegroupAt).toLowerCase()} column.</strong>
                    {addition
                        ? ` Its sum is ${work.columns.find(column => column.placeExponent === droppedRegroupAt)!.workingValue}, so the work must pass a carry of 1 to the ${placeName(droppedRegroupAt + 1).toLowerCase()} column.`
                        : ` The work used ten extra ${placeName(droppedRegroupAt).toLowerCase()}. Record the exchange by taking 1 from the ${placeName(droppedRegroupAt + 1).toLowerCase()} column before that column is calculated.`}</p>
                    <p>With the regrouping restored, the next column writes
                        {' '}{work.columns.find(column => column.placeExponent === droppedRegroupAt + 1)!.resultDigit}.
                        Continue the corrected columns to get <strong>{work.result.numeral}</strong>.</p></>}
        </WorkedAnswer>}
    </>;
}

function ProductReviewWork({data, solved}: {data: ProductReview; solved: boolean}) {
    const {work, proposedProduct} = data;
    const valid = proposedProduct.scale === work.product.scale;
    return <>
        <p>Written calculation for <strong>{work.multiplicand.numeral} × {work.multiplier.numeral}</strong>.</p>
        <div className="mx-auto w-fit rounded border border-slate-300 px-4 py-2 text-right font-mono" aria-label="Written partial products">
            <div>{work.multiplicand.coefficient}</div><div>× {work.multiplier.coefficient}</div>
            <div className="border-y border-slate-600">{work.partialRows.map(({alignedProduct, shiftPlaces}) =>
                <div key={shiftPlaces}>{shiftPlaces > 0 ? '+ ' : ''}{alignedProduct}</div>)}</div>
            <div className="font-bold">{work.unscaledProduct}</div>
        </div>
        <p>The proposed final step puts {proposedProduct.scale} digits after the decimal point to write
            <strong> {proposedProduct.numeral}</strong>.</p>
        {solved && <WorkedAnswer>
            <p><strong>{valid ? 'All steps are valid.' : 'The first error is the final decimal placement.'}</strong> The coefficient
                products are aligned by the place of each multiplier digit. The two decimal factors have {work.multiplicand.scale} and
                {' '}{work.multiplier.scale} decimal places, so together they require {work.product.scale} places in the product.</p>
            <p>Write <strong>{work.product.numeral}</strong>.</p>
        </WorkedAnswer>}
    </>;
}

function QuotientReviewWork({data, solved}: {data: QuotientReview; solved: boolean}) {
    const {work, proposed} = data;
    const valid = proposed.divisor.numeral === work.divisor.numeral;
    return <>
        <p>Written calculation for <strong>{work.dividend.numeral} ÷ {work.divisor.numeral}</strong>.</p>
        <p>Proposed setup <strong>{proposed.normalization.dividend.numeral} ÷ {proposed.normalization.divisor}</strong></p>
        <table className="w-full border-collapse text-base" aria-label="Proposed long-division steps">
            <thead className="bg-slate-100"><tr>{['Quotient place', 'Partial dividend', 'Digit written', 'Product subtracted', 'Remainder'].map(label =>
                <th className={cell} key={label}>{label}</th>)}</tr></thead>
            <tbody>{proposed.steps.map(step => <tr key={step.endColumnIndex}>
                {[placeName(step.quotientPlaceExponent), step.partialDividend, step.quotientDigit, step.product, step.remainder].map((value, index) =>
                    <td className={cell} key={index}>{value}</td>)}
            </tr>)}</tbody>
        </table>
        <p>Proposed quotient <strong>{proposed.quotient.numeral}</strong></p>
        {solved && <WorkedAnswer>
            <p><strong>{valid ? 'All steps are valid.' : 'The first error is in the setup. Only the divisor was scaled.'}</strong> Multiplying
                both operands by {work.normalization.powerOfTen} preserves the quotient and gives {work.normalization.dividend.numeral}
                {' ÷ '}{work.normalization.divisor}.</p>
            <p>The correct quotient is <strong>{work.quotient.numeral}</strong>. The check
                {' '}{work.quotient.numeral} × {work.divisor.numeral} = {work.dividend.numeral} recovers the original dividend.</p>
        </WorkedAnswer>}
    </>;
}

export function DecimalStepReviewCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>; config: DecimalStepReviewViewConfig}) {
    const {data} = payload.problem;
    if (!isDecimalAlgorithmTraceProblem(data)) throw new ViewValidationError(VIEW_ID, 'Expected one complete trace of decimal written work.');
    const solved = payload.isSolutionView;
    return <ExerciseCard title="Check the written decimal calculation">
        <p>Check how each step uses place value. If you find an error, identify the first one and justify a repair.
            If every step is valid, explain why.</p>
        {data.operation === 'multiplication' ? <ProductReviewWork data={data} solved={solved} />
            : data.operation === 'division' ? <QuotientReviewWork data={data} solved={solved} />
            : <ColumnReviewWork data={data} solved={solved} />}
    </ExerciseCard>;
}

export const DecimalStepReview = withConfig(DecimalStepReviewViewSchema, DecimalStepReviewCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<DecimalStepReview payload={payload} />);
    };
}
