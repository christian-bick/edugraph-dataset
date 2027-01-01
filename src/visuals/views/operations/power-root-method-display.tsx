import type {PowerRootMethodTraceProblem, RootBracket, RootTrace, RootTracePlan} from '../../../types/power-root-method-trace.ts';

const cell = 'border border-slate-300 px-2 py-1 text-center';

export const bracketText = ([lower, upper]: RootBracket) => `[${lower}, ${upper}]`;

export function PowerRootRequest({data}: {data: PowerRootMethodTraceProblem}) {
    return data.operation === 'power'
        ? <p>Find <strong>{data.base}<sup>{data.exponent}</sup></strong> exactly.</p>
        : <p>Find a bracket for <strong>√{data.radicand}</strong> after {data.updates} updates.</p>;
}

export function PowerProductsTable({products, complete}: {products: readonly number[]; complete: boolean}) {
    return <table aria-label="Running products" className="w-full border-collapse text-base">
        <tbody>
            <tr className="bg-slate-100"><th scope="row" className={cell}>Factors used</th>
                {products.map((_, index) => <td className={cell} key={index}>{index === 0 ? 'Start' : index}</td>)}</tr>
            <tr><th scope="row" className={cell}>Running product</th>
                {products.map((product, index) => <td className={cell} key={index}>{complete || index === 0 ? product : '—'}</td>)}</tr>
        </tbody>
    </table>;
}

export function RootBracketTable({trace, complete, highlight}: {
    trace: RootTrace; complete: boolean; highlight?: number | null;
}) {
    return <table aria-label="Square-root bisection steps" className="w-full border-collapse text-base">
        <thead className="bg-slate-100"><tr>{['Update', 'Starting bracket', 'Midpoint', 'Midpoint squared', 'New bracket'].map(label =>
            <th scope="col" key={label} className={cell}>{label}</th>)}</tr></thead>
        <tbody>{trace.steps.map((step, index) => <tr key={index} className={highlight === index ? 'bg-amber-100' : undefined}>
            {[index + 1, complete || index === 0 ? bracketText(step.bracket) : '—', complete ? step.midpoint : '—',
                complete ? step.square : '—', complete ? bracketText(step.next) : '—'].map((value, column) =>
                <td key={column} className={`${cell} tabular-nums`}>{value}</td>)}
        </tr>)}</tbody>
    </table>;
}

export function RootBracketResult({data}: {data: RootTracePlan}) {
    const [lower, upper] = data.trace.result;
    return <p>After {data.updates} updates, <strong>{lower} &lt; √{data.radicand} &lt; {upper}</strong>.
        The final endpoints still satisfy {lower}<sup>2</sup> &lt; {data.radicand} &lt; {upper}<sup>2</sup>.</p>;
}
