import {type BarBaselineComparison, isBarBaselineComparison} from '../../../types/problem-guards/bar-baseline-comparison.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {DisplayCard, DisplayValues, QuantityDisplay} from './quantity-display-card.tsx';

export function requireBarBaselineComparison(viewId: string, value: unknown): BarBaselineComparison {
    if (!isBarBaselineComparison(value)) {
        throw new ViewValidationError(viewId, 'Expected one set of integer counts on zero and truncated bar scales.');
    }
    return value;
}

export function BarBaselineComparisonCard({data, seed, solution, media}: {
    data: BarBaselineComparison;
    seed: number;
    solution: boolean;
    media: boolean;
}) {
    const [leader, runnerUp] = [...data.data].sort((a, b) => b.value - a.value);
    const truncated = {...data, reference: data.truncatedReference,
        intervals: data.intervals - data.truncatedReference / data.increment};
    const charts = seed % 2 === 0 ? [data, truncated] : [truncated, data];
    const truncatedName = charts[0] === truncated ? 'Chart A' : 'Chart B';
    const zeroName = charts[0] === data ? 'Chart A' : 'Chart B';

    return <DisplayCard>
        <h1 className="text-2xl font-semibold">{media ? 'How does the headline frame the comparison?' : 'Compare two bar charts'}</h1>
        <div className="mx-auto w-fit text-sm"><DisplayValues data={data} /></div>
        {media && <aside className="space-y-1 rounded bg-slate-100 p-3" data-role="headline" data-chart={truncatedName}>
            <p className="text-sm">Headline published with {truncatedName}</p>
            <p className="font-serif text-xl font-bold">{leader!.name} pulls far ahead</p>
        </aside>}
        <div className="grid items-start gap-3 min-[640px]:grid-cols-2">
            {charts.map((chart, index) => <figure key={chart.reference} className="rounded border border-slate-200 bg-white p-2"
                data-baseline={chart.reference} data-top-tick={chart.reference + chart.increment * chart.intervals}>
                <figcaption className="font-semibold">{index === 0 ? 'Chart A' : 'Chart B'}</figcaption>
                <QuantityDisplay data={chart} increment={chart.increment} />
            </figure>)}
        </div>
        {solution ? <div className="space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3" data-role="baseline-explanation">
            <p>{truncatedName} starts at {data.truncatedReference}. The gap between the bars takes up more of that chart.
                {' '}{leader!.name} has {leader!.value} {data.unit} and {runnerUp!.name} has {runnerUp!.value},
                a difference of {leader!.value - runnerUp!.value} in both charts.</p>
            <p>{zeroName} starts at zero. Use it for a fair comparison because its full bar lengths show the counts in proportion.</p>
            {media && <p data-role="headline-explanation">The headline may be trying to make the lead for {leader!.name} sound important.
                A reader who focuses on the clipped bars and the words “far ahead” may imagine a much bigger lead.</p>}
        </div> : <div className="space-y-2">
            <p>Compare {leader!.name} with {runnerUp!.name}. How do the starting values change the impression of the gap?
                Which display would you use for a fair comparison, and why?</p>
            {media && <p>What might the editor be trying to suggest with the headline? How might it affect what a reader thinks?</p>}
        </div>}
    </DisplayCard>;
}
