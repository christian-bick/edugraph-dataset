import type {PairedIntervalRatesProblem} from '../../../../types/paired-interval-rates.ts';
import {comparedRuleText, PairedRateDisplays, type RateContext} from './displays.tsx';

export function IntervalRateWorkspace({data, context, solved}: {
    data: PairedIntervalRatesProblem; context: RateContext; solved: boolean;
}) {
    const [start, middle] = data.inputs;
    const fields = [
        ['Model A rule', 'y = ' + comparedRuleText(data.linear)],
        ['Model B rule', 'y = ' + comparedRuleText(data.nonlinear)],
        ['Table step', middle - start]
    ] as const;
    return <section className="space-y-3 rounded-md border border-slate-300 bg-slate-50 p-3" data-role="comparison-workspace">
        <dl className="grid gap-2 text-sm sm:grid-cols-3">
            {fields.map(([label, value]) => <div key={label}>
                <dt className="font-semibold">{label}</dt>
                <dd className="min-h-8 rounded border border-slate-300 bg-white px-2 py-1 font-mono">
                    {solved ? value : '—'}
                </dd>
            </div>)}
        </dl>
        <PairedRateDisplays data={data} context={context} />
    </section>;
}
