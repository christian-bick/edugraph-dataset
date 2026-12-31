import type {ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {DecimalMethodComparisonProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {DecimalDivisionGrid} from '../decimal-standard-view.tsx';
import {columnUnit} from '../standard-column-calculations.tsx';
import {DecimalMethodSelectionViewSchema} from './spec.ts';
import {isDecimalMethodComparisonProblem} from './validation.ts';
import {DecimalCoefficientWork, DecimalColumnWork} from './written-work.tsx';
import '../../../../tailwind.css';

const VIEW_ID = 'decimal-method-selection';
const symbols = {addition: '+', subtraction: '−', multiplication: '×', division: '÷'} as const;

interface MethodExercise {
    readonly expression: string;
    readonly result: string;
    readonly sharedSetup?: ReactNode;
    readonly methods: readonly ReactNode[];
    readonly steps: readonly string[];
    readonly calculation: ReactNode;
}

function project(data: DecimalMethodComparisonProblem): MethodExercise {
    const symbol = symbols[data.operation];
    switch (data.operation) {
        case 'addition':
        case 'subtraction': {
            const {work, methods} = data;
            const addition = data.operation === 'addition';
            return {
                expression: `${work.top.numeral} ${symbol} ${work.bottom.numeral}`,
                result: work.result.numeral,
                methods: methods.map(method => <>
                    <p>{method.alignment === 'decimal-point'
                        ? 'Line up the decimal points and use 0 for each missing fractional place.'
                        : 'Line up the last written digits and leave both numbers as written.'}</p>
                    <div className="mx-auto mt-2 w-fit border-b border-slate-600 px-2 pb-1 text-right font-mono text-lg tabular-nums">
                        <div>{method.topNumeral}</div>
                        <div>{symbol} {method.bottomNumeral}</div>
                    </div>
                </>),
                steps: [
                    `Line up equal place values by writing ${work.top.numeral} as ${work.alignment.topNumeral}. Aligning the last written digits would mix ${columnUnit(-work.top.scale)} and ${columnUnit(-work.bottom.scale)}.`,
                    addition
                        ? 'Add from right to left. Carry ten units of one place as one unit in the next place.'
                        : 'Subtract from right to left. When needed, regroup one unit from the place to the left as ten units of the current place.',
                    'Place the result’s decimal point directly below the others, between the ones and tenths columns.'
                ],
                calculation: <DecimalColumnWork data={work} />
            };
        }
        case 'multiplication': {
            const {work, methods} = data;
            return {
                expression: `${work.multiplicand.numeral} × ${work.multiplier.numeral}`,
                result: work.product.numeral,
                sharedSetup: <div data-role="whole-number-product" className="space-y-1">
                    <p>Using whole-number coefficients, <span className="font-mono">
                        {work.multiplicand.coefficient} × {work.multiplier.coefficient} = {work.unscaledProduct}
                    </span>.</p>
                    <p>The ones row starts with a shift of {work.partialRows[0]!.shiftPlaces} places.</p>
                </div>,
                methods: methods.map(({decimalPlaces}) =>
                    <p>Multiply as whole numbers in columns, then put the point {decimalPlaces} places from the right.</p>),
                steps: [
                    'Multiply the whole-number coefficients, starting with the ones digit of the bottom factor.',
                    'Shift each partial row to its place and add the rows.',
                    `The coefficients count ${columnUnit(-work.multiplicand.scale)} and ${columnUnit(-work.multiplier.scale)}. Their product counts ${columnUnit(-work.decimalPlacement.totalScale)}, so restore ${work.multiplicand.scale} + ${work.multiplier.scale} = ${work.decimalPlacement.totalScale} decimal places.`
                ],
                calculation: <DecimalCoefficientWork data={work} />
            };
        }
        case 'division': {
            const {work, methods} = data;
            const {normalization} = work;
            return {
                expression: `${work.dividend.numeral} ÷ ${work.divisor.numeral}`,
                result: work.quotient.numeral,
                sharedSetup: <p>For exact division, the final remainder is {work.steps.at(-1)!.remainder}.</p>,
                methods: methods.map(method => <>
                    <p>{method.dividend.numeral === normalization.dividend.numeral
                        ? `Multiply both numbers by ${normalization.powerOfTen} before dividing.`
                        : `Multiply only the divisor by ${normalization.powerOfTen} before dividing.`}</p>
                    <div className="mx-auto mt-2 flex w-fit items-center font-mono text-lg tabular-nums" aria-label={`${method.dividend.numeral} divided by ${method.divisor}`}>
                        <span className="pr-2">{method.divisor}</span>
                        <span className="rounded-tl border-l border-t border-slate-700 px-2">{method.dividend.numeral}</span>
                    </div>
                </>),
                steps: [
                    `Multiply both numbers by ${normalization.powerOfTen} to get ${normalization.dividend.numeral} ÷ ${normalization.divisor}. The quotient stays the same because both numbers are scaled by the same factor.`,
                    'Divide the whole-number part. Multiply by the first quotient digit, subtract and bring down the next digit.',
                    'Place the quotient’s decimal point above the point in the new dividend, then continue into the fractional places.'
                ],
                calculation: <DecimalDivisionGrid data={work} divisor={normalization.divisor} hasPoint quotientHasPoint />
            };
        }
    }
}

export function DecimalMethodSelectionCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'operation', 'work', 'methods']);
    if (!isDecimalMethodComparisonProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one applicable decimal method and one competing method for the same calculation.');
    }

    const exercise = project(data);
    const order = seed % 2 === 0 ? [0, 1] : [1, 0];
    const validName = order[0] === 0 ? 'Method A' : 'Method B';
    return (
        <ExerciseCard title="Choose a written decimal method">
            <p className="font-mono text-2xl font-bold" data-role="given-decimal-calculation">{exercise.expression}</p>
            {exercise.sharedSetup}
            <div className="grid gap-3 min-[520px]:grid-cols-2">
                {order.map((method, index) => {
                    const selected = isSolutionView && method === 0;
                    return <section key={method} data-role="decimal-method" data-selected={selected || undefined}
                        className={`space-y-2 rounded-lg border p-3 ${selected ? 'border-emerald-500 bg-emerald-50' : 'border-slate-300 bg-slate-50'}`}>
                        <h2 className="font-semibold">{index === 0 ? 'Method A' : 'Method B'}</h2>
                        {exercise.methods[method]}
                    </section>;
                })}
            </div>
            {isSolutionView ? (
                <WorkedAnswer>
                    <h2 className="font-bold" data-role="applicable-method">{validName} applies.</h2>
                    <ol className="list-decimal space-y-1 pl-6">
                        {exercise.steps.map((step, index) => <li key={index}>{step}</li>)}
                    </ol>
                    {exercise.calculation}
                    <p className="text-center font-mono text-lg font-bold" data-role="decimal-method-result">
                        {exercise.expression} = {exercise.result}
                    </p>
                </WorkedAnswer>
            ) : (
                <p className="font-semibold">Which method works? Describe its steps in order and explain where the decimal point belongs.</p>
            )}
        </ExerciseCard>
    );
}

export const DecimalMethodSelection = withConfig(DecimalMethodSelectionViewSchema, DecimalMethodSelectionCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<DecimalMethodSelection payload={payload} />);
    };
}
