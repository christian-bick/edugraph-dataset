import {
    type ContextCondition, type ContextualConstraintProblem, satisfiesContextCondition
} from '../../../types/contextual-constraint-problems.ts';
import {WorkedAnswer} from '../quantitative-display.tsx';
import {PolynomialCard} from './polynomial-operation-display.tsx';

const phrases = {'=': 'exactly', '<': 'less than', '≤': 'at most', '≥': 'at least'} as const;

function conditionText(condition: ContextCondition): string {
    const requirement = phrases[condition.relation];
    return condition.quantity === 'cost'
        ? `The order must cost ${requirement} $${condition.bound}.`
        : `The order must contain ${requirement} ${condition.bound} items in total.`;
}

function WeightedSum({condition, data, values}: {
    condition: ContextCondition;
    data: ContextualConstraintProblem;
    values?: readonly number[];
}) {
    return <span>
        {condition.coefficients.map((coefficient, index) => <span key={data.quantities[index]!.symbol}>
            {index ? ' + ' : ''}
            {coefficient === 1 ? '' : values ? `${coefficient} · ` : coefficient}
            {values ? values[index] : <i>{data.quantities[index]!.symbol}</i>}
        </span>)}
    </span>;
}

function Model({data}: {data: ContextualConstraintProblem}) {
    return <>
        {data.conditions.map(condition => <p key={condition.quantity}>
            <WeightedSum condition={condition} data={data} /> {condition.relation} {condition.bound}
        </p>)}
        <p>Each variable is a nonnegative whole number.</p>
    </>;
}

function OptionTable({data}: {data: ContextualConstraintProblem}) {
    return <table className="w-full text-center border-collapse">
        <thead><tr className="border-b border-slate-300"><th>Option</th>
            {data.quantities.map(q => <th key={q.symbol}><i>{q.symbol}</i></th>)}
        </tr></thead>
        <tbody>{data.options.map((values, index) => <tr key={values.join(',')} className="border-b border-slate-200">
            <th>{index + 1}</th>{data.quantities.map((q, i) => <td key={q.symbol}>{values[i]}</td>)}
        </tr>)}</tbody>
    </table>;
}

function OptionExplanation({data, values, index}: {
    data: ContextualConstraintProblem; values: readonly number[]; index: number;
}) {
    const results = data.conditions.map(condition => {
        const total = condition.coefficients.reduce((sum, coefficient, i) => sum + coefficient * values[i]!, 0);
        return {condition, total, pass: satisfiesContextCondition(condition, total)};
    });
    const whole = values.every(value => Number.isInteger(value) && value >= 0);
    const feasible = whole && results.every(result => result.pass);
    return <section className="space-y-1 rounded border border-slate-300 p-3">
        <p><strong>Option {index + 1} is {feasible ? 'viable' : 'nonviable'}.</strong></p>
        {results.map(({condition, total, pass}) => <p key={condition.quantity}>
            <WeightedSum condition={condition} data={data} values={values} /> = {total}.
            {' '}This {pass ? 'meets' : 'violates'} the {condition.quantity === 'cost' ? 'spending' : 'total-count'} condition ({condition.relation} {condition.bound}).
        </p>)}
        <p>{whole ? 'All counts are nonnegative whole numbers.' : 'The fractional counts violate the whole-item requirement.'}</p>
    </section>;
}

export function ContextualConstraintTask({data, mode, answer}: {
    data: ContextualConstraintProblem; mode: 'formalization' | 'viability'; answer: boolean;
}) {
    const viability = mode === 'viability';
    return <PolynomialCard title={viability ? 'Which options meet every requirement?' : 'Write the constraints'}>
        <p>{data.situation} Only whole items can be ordered.</p>
        <ul className="list-disc space-y-1 pl-5">
            {data.quantities.map(({symbol, name, cost}) =>
                <li key={symbol}><i>{symbol}</i> counts {name} at ${cost} each.</li>)}
        </ul>
        <ul className="list-disc space-y-1 pl-5">
            {data.conditions.map(condition => <li key={condition.quantity}>{conditionText(condition)}</li>)}
        </ul>
        {viability ? <>
            <div className="space-y-1 rounded border border-slate-300 p-3"><Model data={data} /></div>
            <OptionTable data={data} />
            <p>Check all conditions for each option. Explain why the order is viable or which condition it violates.</p>
            {answer && data.options.map((values, index) =>
                <OptionExplanation key={values.join(',')} data={data} values={values} index={index} />)}
        </> : <>
            <p>Use the given variables to write each condition. State which values the quantities may take.</p>
            {answer && <WorkedAnswer><Model data={data} /></WorkedAnswer>}
        </>}
    </PolynomialCard>;
}
