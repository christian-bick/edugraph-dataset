import {createRoot} from 'react-dom/client';
import {isMultistepPercentProblem} from '../../../../types/problem-guards/multistep-percent.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {LinkedPercentAdjustment, MultistepPercentProblem as Problem, MultistepPercentRelation, RatioRational} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {percentFactorText, percentRationalText} from '../percent-quantity-presentation.ts';
import {MultistepPercentProblemViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'multistep-percent-problem';

/** Render exact hundredths as decimals. Keep every other rational as a fraction. */
function exactHundredths({numerator, denominator}: RatioRational): string | undefined {
    const digits = BigInt(numerator) * 100n;
    const divisor = BigInt(denominator);
    if (digits % divisor !== 0n) return undefined;
    const hundredths = digits / divisor;
    return hundredths % 100n === 0n ? String(hundredths / 100n)
        : `${hundredths / 100n}.${String(hundredths % 100n).padStart(2, '0')}`;
}

const amount = (value: RatioRational): string => exactHundredths(value) ?? percentFactorText(value);
const dollars = (value: RatioRational): string => `${amount(value)} dollars`;
const percentage = (value: RatioRational): string => `${amount(value)}%`;

const linkedStories = {
    'markdown-tax': {
        premise: (base: string, first: string, second: string) =>
            `A jacket costs ${base} before a ${first} markdown. The store charges ${second} sales tax on the marked-down price.`,
        first: 'Markdown', second: 'Sales tax', question: 'What is the price after the markdown and tax?', answer: 'Final price'
    },
    'markup-discount': {
        premise: (base: string, first: string, second: string) =>
            `A shop pays ${base} for a backpack. It adds a ${first} markup to set the sale price, then takes a ${second} discount from that marked-up price.`,
        first: 'Markup', second: 'Discount', question: 'What is the price after the markup and discount?', answer: 'Final price'
    },
    'gratuity-fee': {
        premise: (base: string, first: string, second: string) =>
            `A bill is ${base} before a ${first} tip. A payment service adds a fee of ${second} of the subtotal including the tip.`,
        first: 'Tip', second: 'Payment fee', question: 'What is the total after the tip and fee?', answer: 'Total paid'
    },
    'commission-fee': {
        premise: (base: string, first: string, second: string) =>
            `A salesperson earns a ${first} commission on ${base} in sales. A processing fee of ${second} of the commission is withheld.`,
        first: 'Commission', second: 'Processing fee', question: 'How much commission remains after the fee?', answer: 'Commission after the fee'
    }
};

function AppliedRate({rate}: {rate: MultistepPercentRelation}) {
    return <>
        <p>{percentage(rate.percent)} = {amount(rate.percent)} ÷ 100 = {percentRationalText(rate.factor)}.</p>
        <p>{percentFactorText(rate.factor)} × {amount(rate.base)} = {dollars(rate.amount)}.</p>
    </>;
}

function AdjustmentWork({label, step}: {label: string; step: LinkedPercentAdjustment}) {
    return <div data-role="percent-adjustment">
        <h2 className="font-semibold">{label}</h2>
        <AppliedRate rate={step.rate} />
        {step.operation !== 'retain' && <p>{amount(step.rate.base)} {step.operation === 'increase' ? '+' : '−'} {amount(step.rate.amount)}
            {' = '}{dollars(step.result)}.</p>}
    </div>;
}

type RateComparison = Extract<Problem, {kind: 'percent-change' | 'percent-error'}>;

function comparisonExpression({rate, observed, comparison, kind}: RateComparison): string {
    const [larger, smaller] = comparison === 'above' ? [observed, rate.base] : [rate.base, observed];
    const difference = `${amount(larger)} − ${amount(smaller)}`;
    return kind === 'percent-error' ? `|${difference}|` : difference;
}

function DetermineRate({data}: {data: RateComparison}) {
    const {rate, comparison, unit} = data;
    const error = data.kind === 'percent-error';
    const direction = comparison === 'above' ? 'increase' : 'decrease';
    const reference = error ? 'accepted value' : 'original value';
    return <>
        <p>{error ? 'Absolute difference' : 'Amount of change'} = {comparisonExpression(data)} = {amount(rate.amount)} {unit}.</p>
        <p>The {reference}, {amount(rate.base)} {unit}, is the reference amount.</p>
        <p>To write the comparison per hundred, multiply both the difference and the reference amount by 100 ÷ {amount(rate.base)}.</p>
        <p>{amount(rate.amount)} ÷ {amount(rate.base)} = {percentRationalText(rate.factor)} = {amount(rate.percent)} ÷ 100.</p>
        <p>The {error ? 'percent error' : `percent ${direction}`} is {percentage(rate.percent)}.</p>
    </>;
}

function ProblemText({data}: {data: Problem}) {
    if (data.kind === 'linked-percent-adjustments') {
        const story = linkedStories[data.context];
        return <>
            <p>{story.premise(dollars(data.first.rate.base), percentage(data.first.rate.percent), percentage(data.second.rate.percent))}</p>
            <p>{story.question} Show your work and include units.</p>
        </>;
    }
    if (data.kind === 'simple-interest') {
        return <>
            <p>A savings account starts with {dollars(data.annual.base)} and earns {percentage(data.annual.percent)} simple interest per year.
                No money is added or withdrawn for {data.years} years.</p>
            <p>What is the final balance? Show your work and include units.</p>
        </>;
    }
    if (data.kind === 'percent-error') {
        const quantity = data.unit === 'dollars' ? 'cost' : 'length';
        return <>
            <p>The accepted {quantity} is {amount(data.rate.base)} {data.unit}. An estimate was {amount(data.observed)} {data.unit}.</p>
            <p>Find the absolute difference {comparisonExpression(data)}.</p>
            <p>Choose the reference amount from the story. Scale it and the difference by the same factor so that the reference
                becomes 100. What is the percent error? Show your work.</p>
        </>;
    }
    const quantity = data.unit === 'dollars' ? 'price' : 'length';
    return <>
        <p>A {quantity} was {amount(data.rate.base)} {data.unit}. It changed to {amount(data.observed)} {data.unit}.</p>
        <p>Find the amount of change by calculating {comparisonExpression(data)}.</p>
        <p>Choose the reference amount from the story. Scale it and the change by the same factor so that the reference becomes 100.
            By what percent did the {quantity} change? State whether it increased or decreased and show your work.</p>
    </>;
}

function WorkedSolution({data}: {data: Problem}) {
    if (data.kind === 'linked-percent-adjustments') {
        const story = linkedStories[data.context];
        return <>
            <AdjustmentWork label={story.first} step={data.first} />
            <AdjustmentWork label={story.second} step={data.second} />
            <p className="font-semibold">{story.answer} = {dollars(data.second.result)}.</p>
        </>;
    }
    if (data.kind === 'simple-interest') {
        return <>
            <p>Find one year of interest using the starting principal.</p>
            <AppliedRate rate={data.annual} />
            <p>Repeat that same interest for {data.years} years. {data.years} × {amount(data.annual.amount)}
                {' = '}{dollars(data.totalInterest)}.</p>
            <p className="font-semibold">Final balance = {amount(data.annual.base)} + {amount(data.totalInterest)}
                {' = '}{dollars(data.finalBalance)}.</p>
        </>;
    }
    return <DetermineRate data={data} />;
}

export function MultistepPercentProblemCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind']);
    if (!isMultistepPercentProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a percent story with exact and consistent calculation witnesses.');
    }
    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Solve a percent problem</h1>
        <div className="mt-4 space-y-3"><ProblemText data={data} /></div>
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4"
            data-role="multistep-percent-solution"><WorkedSolution data={data} /></section>}
    </main>;
}

export const MultistepPercentProblem = withConfig(MultistepPercentProblemViewSchema, MultistepPercentProblemCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<MultistepPercentProblem payload={payload} />);
        }
    };
}
