import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRationalPartialCalculationProblem} from '../../../../types/problem-guards/rational-partial-calculation.ts';
import type {ArithmeticOperation, RationalPartialCalculationProblem, SignedRational} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {QuotientFraction, quotientValueText} from '../../numbers/quotient-fraction.tsx';
import {withConfig} from '../../withConfig.tsx';
import {operationSymbol} from '../arithmetic-word-problem-within-100-helpers.ts';
import {RationalPartialStepExplanationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-partial-step-explanation';

const language = {
    addition: {
        operand: 'second addend', result: 'sum',
        reason: 'The two parts add to the original addend. Adding the first part changes the starting number by that part. Adding the second changes it by the remaining part, so the total change equals the original addend.'
    },
    subtraction: {
        operand: 'number being subtracted', result: 'difference',
        reason: 'The two parts add to the number being subtracted. Subtracting each part changes the starting number by the opposite of that part. Together those two changes equal the opposite of the whole number being subtracted.'
    },
    multiplication: {
        operand: 'second factor', result: 'product',
        reason: 'The unchanged factor scales each part of the split factor. Adding the two partial products combines the scaled parts into the product with the whole factor.'
    },
    division: {
        operand: 'dividend', result: 'quotient',
        reason: 'Dividing by the same nonzero divisor scales each part of the dividend by the same reciprocal. Adding the two partial quotients therefore gives the result of scaling the whole dividend by that reciprocal.'
    }
} as const;

const rightOperand = (value: SignedRational) => value.numerator < 0
    ? `(${quotientValueText(value)})`
    : quotientValueText(value);

function RationalValue({value, atomic = false}: {value: SignedRational; atomic?: boolean}) {
    const content = value.denominator === 1
        ? quotientValueText(value)
        : <QuotientFraction numerator={value.numerator} denominator={value.denominator} />;
    return atomic && value.numerator < 0 ? <span className="whitespace-nowrap">({content})</span> : content;
}

function Equation({left, operation, right, result}: {
    left: SignedRational; operation: ArithmeticOperation; right: SignedRational; result: SignedRational;
}) {
    const symbol = operationSymbol(operation);
    const label = `${quotientValueText(left)} ${symbol} ${rightOperand(right)} = ${quotientValueText(result)}`;
    return <span role="math" aria-label={label} className="inline-flex items-center gap-2 whitespace-nowrap">
        <RationalValue value={left} /> <span>{symbol}</span> <RationalValue value={right} atomic />
        <span>=</span> <RationalValue value={result} />
    </span>;
}

function LocalSteps({data}: {data: RationalPartialCalculationProblem}) {
    const {operation, operands: [left, right], parts: [first, second]} = data;
    if ('intermediate' in data) {
        return <>
            <Equation left={left} operation={operation} right={first} result={data.intermediate} />
            <Equation left={data.intermediate} operation={operation} right={second} result={data.result} />
        </>;
    }
    return data.parts.map((part, index) => <Equation key={index} operation={operation}
        left={operation === 'division' ? part : left} right={operation === 'division' ? right : part}
        result={data.partialResults[index]!} />);
}

function Recombination({data}: {data: RationalPartialCalculationProblem}) {
    const {operation, result, operands: [left], parts: [first, second]} = data;
    if ('partialResults' in data) return <Equation left={data.partialResults[0]} operation="addition"
        right={data.partialResults[1]} result={result} />;

    const symbol = operationSymbol(operation);
    const wrapper = `${quotientValueText(left)} ${symbol} (${quotientValueText(first)} + ${rightOperand(second)})`;
    const steps = `(${quotientValueText(left)} ${symbol} ${rightOperand(first)}) ${symbol} ${rightOperand(second)}`;
    return <span role="math" aria-label={`${wrapper} = ${steps} = ${quotientValueText(result)}`}
        className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <span className="whitespace-nowrap">
            <RationalValue value={left} /> {symbol} (<RationalValue value={first} /> + <RationalValue value={second} atomic />)
        </span>
        <span>=</span>
        <span className="whitespace-nowrap">
            (<RationalValue value={left} /> {symbol} <RationalValue value={first} atomic />) {symbol} <RationalValue value={second} atomic />
        </span>
        <span>=</span>
        <RationalValue value={result} />
    </span>;
}

export function RationalPartialStepExplanationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'operation', 'operands', 'parts', 'result']);
    if (!isRationalPartialCalculationProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact rational calculation with two valid parts that recombine to its result.');
    }
    const {operation, operands: [left, right], parts: [first, second], result} = data;
    const splitOperand = operation === 'division' ? left : right;
    const words = language[operation];
    return <main className="mx-auto max-w-[740px] rounded-2xl border border-slate-200 bg-white p-5 text-slate-900">
        <div className="text-center text-xl font-bold sm:text-2xl" data-role="original-calculation">
            <Equation left={left} operation={operation} right={right} result={result} />
        </div>
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
            <p className="mb-1 text-sm font-semibold">Split the {words.operand}</p>
            <div className="text-lg font-semibold" data-role="split">
                <span role="math" aria-label={`${quotientValueText(splitOperand)} = ${quotientValueText(first)} + ${rightOperand(second)}`}>
                    <RationalValue value={splitOperand} /> = <RationalValue value={first} /> + <RationalValue value={second} atomic />
                </span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2" data-role="partial-steps">
                <LocalSteps data={data} />
            </div>
        </div>
        {isSolutionView
            ? <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 p-4">
                <p>{words.reason}</p>
                <div data-role="recombination" className="mt-2 text-center text-lg font-semibold"><Recombination data={data} /></div>
            </div>
            : <p className="mt-4 font-semibold">
                Explain in words how the two parts give the same {words.result} as the original calculation.
            </p>}
    </main>;
}

export const RationalPartialStepExplanation = withConfig(RationalPartialStepExplanationViewSchema, RationalPartialStepExplanationCore);

let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<RationalPartialStepExplanation payload={payload} />);
    };
}
