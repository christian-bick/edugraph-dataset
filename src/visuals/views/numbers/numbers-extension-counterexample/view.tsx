import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isNumberSystemBoundaryProblem} from '../../../../types/problem-guards/number-system-boundary.ts';
import type {NumberSystemBoundaryProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {QuotientFraction} from '../quotient-fraction.tsx';
import {NumbersExtensionCounterexampleViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'numbers-extension-counterexample';

function SubtractionExample({data}: {data: Extract<NumberSystemBoundaryProblem, {operation: 'subtraction'}>}) {
    const {minuend, subtrahend, difference} = data;
    return <>
        <p className="font-serif text-2xl" data-role="proof-calculation">{minuend} − {subtrahend} = −{Math.abs(difference)}</p>
        <p>Both inputs are natural numbers. The difference is negative, so it lies outside the natural numbers.
            The integers include this negative result. One such pair shows that subtracting two natural numbers can leave their set.</p>
    </>;
}

function DivisionExample({data}: {data: Extract<NumberSystemBoundaryProblem, {operation: 'division'}>}) {
    const {dividend, divisor, value} = data.quotient;
    const reduced = dividend !== value.numerator || divisor !== value.denominator;
    return <>
        <p className="flex flex-wrap items-center gap-2 font-serif text-2xl" data-role="proof-calculation">
            <span>{dividend} ÷ {divisor} =</span><QuotientFraction numerator={dividend} denominator={divisor} />
            {reduced && <><span>=</span><QuotientFraction numerator={value.numerator} denominator={value.denominator} /></>}
        </p>
        <p>Because {dividend} is positive and less than {divisor}, the exact quotient is strictly between 0 and 1.
            These are consecutive integers, so the quotient lies outside the integers.</p>
        <p>The quotient is rational because it is a ratio of integers with a nonzero denominator.
            One such pair shows that dividing integers by a nonzero integer can leave their set.</p>
    </>;
}

export function NumbersExtensionCounterexampleCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isNumberSystemBoundaryProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact counterexample within the stated operand interval.');
    }
    const [minimum, maximum] = data.operandRange;
    const subtraction = data.operation === 'subtraction';
    return <main className="w-[650px] max-w-full space-y-4 rounded-lg border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">{subtraction ? 'Subtracting natural numbers' : 'Dividing integers'}</h1>
        <p>Choose both operands from {minimum} through {maximum}, inclusive.</p>
        {isSolutionView ? <section className="space-y-3 rounded-lg bg-slate-100 p-4" data-role="counterexample-proof">
            <h2 className="font-semibold">One counterexample</h2>
            {subtraction ? <SubtractionExample data={data} /> : <DivisionExample data={data} />}
        </section> : <p>{subtraction
            ? 'Give a subtraction example that leaves the natural numbers.'
            : 'Give a division example with a nonzero divisor that leaves the integers.'}
            {' '}Show the exact result. Explain how your example disproves closure and which larger number system contains the result.</p>}
    </main>;
}

const NumbersExtensionCounterexample = withConfig(NumbersExtensionCounterexampleViewSchema, NumbersExtensionCounterexampleCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<NumbersExtensionCounterexample payload={payload} />);
    };
}
