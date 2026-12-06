import {createRoot} from 'react-dom/client';
import {isRationalOperationContextProblem} from '../../../../types/problem-guards/rational-operation-context.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {RationalOperationContextProblem as Problem, SignedRational} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {formatSignedRational} from '../signed-meaning-helpers.ts';
import {RationalOperationContextInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-operation-context-interpretation';

const units = {
    'degrees-celsius': {symbol: '°C', singular: '°C', plural: '°C'},
    meters: {symbol: 'm', singular: 'meter', plural: 'meters'},
    dollars: {symbol: 'dollars', singular: 'dollar', plural: 'dollars'},
    hours: {symbol: 'h', singular: 'hour', plural: 'hours'}
};

/** Use the decimal only when the displayed digits preserve the whole rational value. */
function numeral({numerator, denominator}: SignedRational): string {
    const magnitude = BigInt(Math.abs(numerator));
    const divisor = BigInt(denominator);
    let remainder = magnitude % divisor;
    let decimals = '';
    while (remainder !== 0n && decimals.length < 6) {
        remainder *= 10n;
        decimals += String(remainder / divisor);
        remainder %= divisor;
    }
    if (remainder !== 0n) return formatSignedRational({numerator, denominator}).replace(/^-/, '−');
    const sign = numerator < 0 ? '−' : '';
    const fractional = decimals ? `.${decimals}` : '';
    return `${sign}${magnitude / divisor}${fractional}`;
}

function magnitudeWithUnit(value: SignedRational, unit: keyof typeof units): string {
    const magnitude = {...value, numerator: Math.abs(value.numerator)};
    const words = units[unit];
    return `${numeral(magnitude)} ${magnitude.numerator === magnitude.denominator ? words.singular : words.plural}`;
}

function signedWithUnit(value: SignedRational, symbol: string): string {
    return `${numeral(value)} ${symbol}`;
}

function equation(data: Problem): string {
    const symbol = units[data.context.unit].symbol;
    if (data.operation === 'addition') {
        return `(${signedWithUnit(data.start, symbol)}) + (${signedWithUnit(data.change, symbol)}) = ${signedWithUnit(data.end, symbol)}`;
    }
    const rate = signedWithUnit(data.rate, `${symbol}/h`);
    const time = signedWithUnit(data.elapsedHours, units.hours.symbol);
    const change = signedWithUnit(data.change, symbol);
    return data.operation === 'multiplication' ? `(${rate}) × ${time} = ${change}` : `(${change}) ÷ ${time} = ${rate}`;
}

function AdditionSituation({data}: {data: Extract<Problem, {operation: 'addition'}>}) {
    const {context, start, change, end} = data;
    const startMagnitude = magnitudeWithUnit(start, context.unit);
    const changeMagnitude = magnitudeWithUnit(change, context.unit);
    const endMagnitude = magnitudeWithUnit(end, context.unit);
    const decreased = change.numerator < 0;
    switch (context.kind) {
        case 'temperature':
            return <>
                <p>The outdoor temperature starts {startMagnitude} {start.numerator < 0 ? 'below' : 'above'} freezing.
                    It {decreased ? 'falls' : 'rises'} by {changeMagnitude}.</p>
                <p>The result is the final temperature, {endMagnitude} {end.numerator < 0 ? 'below' : 'above'} freezing.</p>
            </>;
        case 'elevation':
            return <>
                <p>A hiker starts {startMagnitude} {start.numerator < 0 ? 'below' : 'above'} sea level.
                    The hiker {decreased ? 'descends' : 'climbs'} {changeMagnitude}.</p>
                <p>The result is the final elevation, {endMagnitude} {end.numerator < 0 ? 'below' : 'above'} sea level.</p>
            </>;
        case 'balance':
            return <>
                <p>An account starts {start.numerator < 0 ? `with ${startMagnitude} owed` : `with ${startMagnitude} available`}.
                    A {decreased ? 'charge' : 'deposit'} of {changeMagnitude} changes the balance.</p>
                <p>The result means the account now {end.numerator < 0 ? `owes ${endMagnitude}` : `has ${endMagnitude} available`}.</p>
            </>;
    }
}

function RateSituation({data}: {data: Extract<Problem, {operation: 'multiplication' | 'division'}>}) {
    const {context, elapsedHours, change, rate, operation} = data;
    const quantity = context.kind === 'temperature' ? 'outdoor temperature' : 'water level in a reservoir';
    const time = magnitudeWithUnit(elapsedHours, 'hours');
    const total = magnitudeWithUnit(change, context.unit);
    const hourly = magnitudeWithUnit(rate, context.unit);
    return operation === 'multiplication' ? <>
        <p>The {quantity} falls at a steady rate of {hourly} per hour for {time}.</p>
        <p>The negative result means a total drop of {total}.</p>
    </> : <>
        <p>The {quantity} falls by {total} over {time}.</p>
        <p>The negative quotient means it falls by {hourly} per hour on average.</p>
    </>;
}

export function RationalOperationContextInterpretationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'operation', 'context', 'change']);
    if (!isRationalOperationContextProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected a complete signed rational calculation with consistent quantities and units.');
    }
    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Write a situation for the calculation</h1>
        <p className="mt-4 rounded-lg border border-slate-300 bg-white p-3 text-center text-2xl font-semibold tabular-nums"
            data-role="rational-context-equation">{equation(data)}</p>
        <p className="mt-4">Describe a real-world situation that fits the equation. Include what each number represents
            and explain what the sign and unit of the result mean in your situation.</p>
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4"
            data-role="rational-context-example">
            {data.operation === 'addition' ? <AdditionSituation data={data} /> : <RateSituation data={data} />}
        </section>}
    </main>;
}

export const RationalOperationContextInterpretation = withConfig(
    RationalOperationContextInterpretationViewSchema, RationalOperationContextInterpretationCore
);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<RationalOperationContextInterpretation payload={payload} />);
        }
    };
}
