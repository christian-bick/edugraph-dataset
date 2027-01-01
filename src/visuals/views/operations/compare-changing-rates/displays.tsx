import {intervalRuleNumber, intervalRuleValue, type IntervalRateRule, type PairedIntervalRatesProblem} from '../../../../types/paired-interval-rates.ts';
import type {SignedRational} from '../../../../types/problems.ts';
import {CoordinatePlot, equationText} from '../../quantitative-display.tsx';

export const rateContexts = {
    quadratic: {text: 'Two carts move along level tracks. The models give each cart’s position along its track at different times.',
        x: 'Time x (seconds)', y: 'Distance (meters)', change: 'meters', rate: 'm/s'},
    inverse: {text: 'Two models predict how long it takes to drain a tank at different constant flow settings.',
        x: 'Flow x (liters/minute)', y: 'Time (minutes)', change: 'minutes', rate: 'minutes per (liter/minute)'}
} as const;
export type RateContext = typeof rateContexts[keyof typeof rateContexts];
export type ComparedRules = readonly [IntervalRateRule, IntervalRateRule];
export const rateCell = 'border border-slate-300 px-2 py-1.5';

export function exactRateNumber(value: SignedRational): string {
    return String(value.numerator).replace('-', '−') + (value.denominator === 1 ? '' : '/' + value.denominator);
}

export function comparedRuleText(rule: IntervalRateRule): string {
    if (rule.family === 'affine') return equationText(rule.slope, rule.intercept).replace(/^y = /, '');
    if (rule.family === 'inverse') return `${rule.factor}/x`;
    return (rule.factor === 1 ? '' : rule.factor === -1 ? '−' : String(rule.factor)) + 'x²';
}

export function PairedRateGraph({rules, inputs, context}: {
    rules: ComparedRules; inputs: PairedIntervalRatesProblem['inputs']; context: RateContext;
}) {
    const [start, , end] = inputs;
    const plot = (rule: IntervalRateRule) => Array.from({length: 97}, (_, index) => {
        const x = start + (end - start) * index / 96;
        return {x, y: intervalRuleNumber(rule, x)};
    });
    const series = rules.map(plot);
    const scalePoints = series.flat();
    return <div className="grid gap-3 sm:grid-cols-2" data-role="paired-rate-plot">
        {rules.map((rule, index) => {
            const name = index === 0 ? 'A' : 'B';
            const marks = inputs.map(x => ({x, y: intervalRuleNumber(rule, x)}));
            return <figure key={name} data-series={name}>
                <figcaption className="pb-1 text-sm font-semibold">Model {name}</figcaption>
                <CoordinatePlot scalePoints={scalePoints} line={series[index]} markedEndpoints={marks}
                    xLabel={context.x} yLabel={context.y} />
            </figure>;
        })}
    </div>;
}

export function PairedRateTable({rules, rows, requested, context}: {
    rules: ComparedRules; rows: readonly number[]; requested: PairedIntervalRatesProblem['inputs']; context: RateContext;
}) {
    return <table className="w-full border-collapse text-center text-sm" data-role="paired-rate-table">
        <thead className="bg-slate-100"><tr>
            <th scope="col" className={rateCell}>{context.x}</th><th scope="col" className={rateCell}>A · {context.change}</th>
            <th scope="col" className={rateCell}>B · {context.change}</th>
        </tr></thead>
        <tbody>{rows.map(x => <tr key={x} className={requested.includes(x) ? 'bg-sky-50' : undefined} data-input={x}>
            <th scope="row" className={rateCell}>{x}</th>
            {rules.map((rule, index) => <td key={index} className={rateCell}>{exactRateNumber(intervalRuleValue(rule, x))}</td>)}
        </tr>)}</tbody>
    </table>;
}

export function PairedRateDisplays({rules, data, context, rows}: {
    rules: ComparedRules; data: PairedIntervalRatesProblem; context: RateContext; rows: readonly number[];
}) {
    return <div className="space-y-3">
        <PairedRateGraph rules={rules} inputs={data.inputs} context={context} />
        <PairedRateTable rules={rules} rows={rows} requested={data.inputs} context={context} />
    </div>;
}
