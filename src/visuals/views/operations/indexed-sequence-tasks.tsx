import type {IndexedSequenceProblem} from '../../../types/problems.ts';
import {ExerciseCard, NumberPairsTable, WorkedAnswer} from '../quantitative-display.tsx';

type Data = IndexedSequenceProblem;
type Props = {data: Data; answer: boolean};

const delta = (n: number) => n < 0 ? ` − ${-n}` : ` + ${n}`;
const offset = (index: number) => index ? `(n − ${index})` : 'n';
const commonName = (data: Data) => data.family === 'arithmetic' ? 'common difference' : 'common ratio';
const recurrence = (data: Data) => data.family === 'arithmetic'
    ? `a(n) = a(n − 1)${delta(data.common)}`
    : `a(n) = ${data.common} · a(n − 1)`;
const explicit = (data: Data) => data.family === 'arithmetic'
    ? <>{data.firstTerm}{delta(data.common)} · {offset(data.firstIndex)}</>
    : <>{data.firstTerm} · {data.common}<sup>{offset(data.firstIndex)}</sup></>;
const indexCondition = (data: Data, first = data.firstIndex) =>
    data.lastIndex === null ? `integers n ≥ ${first}` : `integers ${first} ≤ n ≤ ${data.lastIndex}`;

function RecursiveRule({data}: {data: Data}) {
    return <p>a({data.firstIndex}) = {data.firstTerm}. For {indexCondition(data, data.firstIndex + 1)}, {recurrence(data)}.</p>;
}

function ExplicitRule({data}: {data: Data}) {
    return <p>a(n) = {explicit(data)} for {indexCondition(data)}.</p>;
}

function Rule({data, recursive}: {data: Data; recursive: boolean}) {
    return recursive ? <RecursiveRule data={data} /> : <ExplicitRule data={data} />;
}

export function SequenceRuleWritingTask({data, answer, recursive}: Props & {recursive: boolean}) {
    return <ExerciseCard title={recursive ? 'Write a recursive rule' : 'Write an explicit rule'}>
        <p>This {data.family} sequence is defined for {indexCondition(data)}. The table shows its first four terms.</p>
        <NumberPairsTable points={data.terms.map(({index, value}) => ({x: index, y: value}))} />
        <p>{recursive ? 'Give the initial indexed term and a rule for each later term.' :
            'Write a formula for the term at any allowed index n using n directly.'}</p>
        {answer && <WorkedAnswer>
            <p>The {commonName(data)} is {data.common}. The first term is at index {data.firstIndex}.</p>
            <Rule data={data} recursive={recursive} />
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function SequenceRuleConversionTask({data, answer, explicitResult}: Props & {explicitResult: boolean}) {
    return <ExerciseCard title={explicitResult ? 'Convert to an explicit rule' : 'Convert to a recursive rule'}>
        <Rule data={data} recursive={explicitResult} />
        <p>Write an equivalent {explicitResult ? 'explicit formula for n' : 'recurrence with an initial term'}.
            Keep the same domain.</p>
        {answer && <WorkedAnswer>
            <p>The index difference n − {data.firstIndex} counts how many steps follow the first term.
                The {commonName(data)} is {data.common}.</p>
            <Rule data={data} recursive={!explicitResult} />
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function SequenceContextTask({data, answer, recursive}: Props & {recursive: boolean}) {
    const example = {...data, ...data.contextualModel};
    const lastOffset = example.lastIndex - data.firstIndex;
    const last = data.family === 'arithmetic'
        ? example.firstTerm + lastOffset * data.common
        : example.firstTerm * data.common ** lastOffset;
    return <ExerciseCard title={recursive ? 'Model the update as a recurrence' : 'Model the sequence'}>
        <p>A tank contains {example.firstTerm} liters at its first reading, numbered {data.firstIndex}.
            Each subsequent reading has {data.family === 'arithmetic'
                ? `${Math.abs(data.common)} liters ${data.common < 0 ? 'less' : 'more'} than`
                : `${data.common} times as much water as`} the preceding reading.
            The final reading is numbered {example.lastIndex}.</p>
        <p>{recursive ? 'Write the initial term and the update in indexed notation. State the allowed indices.' :
            'Write an explicit rule or a recurrence. Explain what the first term and the step mean, and find the final amount.'}</p>
        {answer && <WorkedAnswer>
            <Rule data={example} recursive={recursive} />
            <p>The index counts readings by their labels. The initial reading is {example.firstTerm} liters.
                The {commonName(data)} is {data.common}{data.family === 'arithmetic' ? ' liters per reading' : ''}.</p>
            {!recursive && <p>After {lastOffset} updates, reading {example.lastIndex} records {last} liters.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function SequenceFunctionDomainTask({data, answer, recursive}: Props & {recursive: boolean}) {
    return <ExerciseCard title="Explain why the sequence is a function">
        <Rule data={data} recursive={recursive} />
        <p>What is the domain? What does a(n) mean, and why is there exactly one value for each input?</p>
        {answer && <WorkedAnswer>
            <p>The admitted inputs are {indexCondition(data)}. The output a(n) is the term at index n.</p>
            <p>{recursive ? 'The first term is fixed and the update determines one value from each preceding term.' :
                'The expression determines a single numerical value at every admitted integer.'}
                {' '}The output values need not be integers or be different from one another.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function FiniteSumDerivationTask({data, answer}: Props) {
    const [a, r, n] = data.sumNotation;
    return <ExerciseCard title="Derive the finite geometric sum">
        <p>Let {n} be a positive integer. The {n} terms start with {a} and have common ratio {r}.</p>
        <p>S = {a} + {a}{r} + {a}{r}² + ⋯ + {a}{r}<sup>{n}−1</sup></p>
        <p>Derive a formula for S and handle any case where a division would be undefined.</p>
        {answer && <WorkedAnswer>
            <p>Multiply by {r} to get {r}S = {a}{r} + {a}{r}² + ⋯ + {a}{r}<sup>{n}</sup>.</p>
            <p>Subtract this equation from the original. Every intermediate term cancels, giving
                {' '}(1 − {r})S = {a} − {a}{r}<sup>{n}</sup> = {a}(1 − {r}<sup>{n}</sup>).</p>
            <p>If {r} ≠ 1, divide by 1 − {r} to get S = {a}(1 − {r}<sup>{n}</sup>)/(1 − {r}).</p>
            <p>If {r} = 1, each of the {n} terms equals {a}, so S = {n}{a}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function FiniteSumApplicationTask({data, answer, contextual}: Props & {contextual: boolean}) {
    const {firstTerm, ratio, count, sum} = data.geometricSum;
    return <ExerciseCard title="Find the total of a finite geometric sequence">
        {contextual ? <p>A facility uses {firstTerm} liters of water on the first day of a {count}-day trial.
                Each following day uses {ratio} times the previous day’s amount. How much water does it use across the whole trial?</p>
            : <p>A geometric progression begins with {firstTerm} and has common ratio {ratio}.
                Use the finite geometric sum formula to find the total of its first {count} terms.</p>}
        {answer && <WorkedAnswer>
            <p>The first term is {firstTerm}, the common ratio is {ratio}, and there are {count} terms.</p>
            <p>{ratio === 1 ? <>Every term equals {firstTerm}, so S = {count} · {firstTerm} = {sum}.</>
                : <>S = {firstTerm}(1 − {ratio}<sup>{count}</sup>)/(1 − {ratio}) = {sum}.</>}</p>
            {contextual && <p>The trial uses {sum} liters in total.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
