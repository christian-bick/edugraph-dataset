import {intervalRuleNumber, type IntervalRateRule, type PairedIntervalRatesProblem} from '../../../../types/paired-interval-rates.ts';
import type {SignedRational} from '../../../../types/problems.ts';
import {CoordinatePlot, equationText} from '../../quantitative-display.tsx';

export const rateContexts = {
    quadratic: {text: 'Two carts move along level tracks. The models give each cart’s position along its track at different times.',
        x: 'Time x (seconds)', y: 'Distance (meters)', change: 'meters', rate: 'm/s'},
    inverse: {text: 'Two models predict how long it takes to drain a tank at different constant flow settings.',
        x: 'Flow x (liters/minute)', y: 'Time (minutes)', change: 'minutes', rate: 'minutes per (liter/minute)'}
} as const;
export type RateContext = typeof rateContexts[keyof typeof rateContexts];
export const comparedModels = ['linear', 'nonlinear'] as const;
export const rateCell = 'border border-slate-300 px-2 py-1.5';

export function exactRateNumber(value: SignedRational): string {
    return String(value.numerator).replace('-', '−') + (value.denominator === 1 ? '' : '/' + value.denominator);
}

export function comparedRuleText(rule: IntervalRateRule): string {
    if (rule.family === 'affine') return equationText(rule.slope, rule.intercept).replace(/^y = /, '');
    if (rule.family === 'inverse') return `${rule.factor}/x`;
    return (rule.factor === 1 ? '' : rule.factor === -1 ? '−' : String(rule.factor)) + 'x²';
}

function PairedRateGraph({data, context}: {data: PairedIntervalRatesProblem; context: RateContext}) {
    const {inputs, evidence} = data;
    const [start, , end] = inputs;
    const plot = (rule: IntervalRateRule) => Array.from({length: 97}, (_, index) => {
        const x = start + (end - start) * index / 96;
        return {x, y: intervalRuleNumber(rule, x)};
    });
    const series = comparedModels.map(model => plot(data[model]));
    const scalePoints = series.flat();
    return <div className="grid gap-3 sm:grid-cols-2" data-role="paired-rate-plot">
        {comparedModels.map((model, index) => {
            const name = index === 0 ? 'A' : 'B';
            const marks = inputs.map((x, rowIndex) => {
                const output = evidence.outputs[rowIndex]![model];
                return {x, y: output.numerator / output.denominator};
            });
            return <figure key={name} data-series={name}>
                <figcaption className="pb-1 text-sm font-semibold">Model {name}</figcaption>
                <CoordinatePlot scalePoints={scalePoints} line={series[index]} markedEndpoints={marks}
                    xLabel={context.x} yLabel={context.y} />
            </figure>;
        })}
    </div>;
}

function PairedRateTable({data, context}: {data: PairedIntervalRatesProblem; context: RateContext}) {
    return <table className="w-full border-collapse text-center text-sm" data-role="paired-rate-table">
        <thead className="bg-slate-100"><tr>
            <th scope="col" className={rateCell}>{context.x}</th><th scope="col" className={rateCell}>A · {context.change}</th>
            <th scope="col" className={rateCell}>B · {context.change}</th>
        </tr></thead>
        <tbody>{data.inputs.map((x, rowIndex) => <tr key={x} className="bg-sky-50" data-input={x}>
            <th scope="row" className={rateCell}>{x}</th>
            {comparedModels.map(model => <td key={model} className={rateCell}>{exactRateNumber(data.evidence.outputs[rowIndex]![model])}</td>)}
        </tr>)}</tbody>
    </table>;
}

export function PairedRateDisplays({data, context}: {data: PairedIntervalRatesProblem; context: RateContext}) {
    return <div className="space-y-3">
        <PairedRateGraph data={data} context={context} />
        <PairedRateTable data={data} context={context} />
    </div>;
}
