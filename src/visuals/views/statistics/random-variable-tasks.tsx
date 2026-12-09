import type {DecisionPayoffProblem, FairAllocationProblem, FiniteRandomVariableProblem} from '../../../types/random-variable-problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

const decimal = (n: number) => Number(n.toFixed(3)).toString();

function SectorTable({values, reveal}: {values: readonly number[]; reveal: boolean}) {
    return <table className="w-full text-center tabular-nums">
        <thead><tr><th>Sector</th>{values.map((_, i) => <th key={i}>{i + 1}</th>)}</tr></thead>
        <tbody><tr><th>Points</th>{values.map((value, i) => <td key={i}>{reveal ? value : '□'}</td>)}</tr></tbody>
    </table>;
}

function DistributionTable({data, probabilities}: {data: FiniteRandomVariableProblem; probabilities: boolean}) {
    return <table className="w-full text-center tabular-nums">
        <thead><tr><th>Points</th>{data.distribution.map(row => <th key={row.value}>{row.value}</th>)}</tr></thead>
        <tbody><tr><th>{probabilities ? 'Probability' : 'Observed count'}</th>
            {data.distribution.map(row => <td key={row.value}>{probabilities ? `${row.count}/${data.total}` : row.count}</td>)}
        </tr></tbody>
    </table>;
}

function DistributionPlot({data, histogram}: {data: FiniteRandomVariableProblem; histogram: boolean}) {
    const {distribution, total} = data;
    const min = distribution[0]!.value, max = distribution.at(-1)!.value;
    const slot = 420 / (histogram ? max - min + 1 : distribution.length);
    return <svg className="w-full" viewBox="0 0 550 240" role="img" aria-label="Distribution of the number of points">
        <text x="12" y="16" fontSize="13">Probability</text>
        <line x1="62" y1="27" x2="62" y2="192" stroke="#334155" />
        <line x1="62" y1="192" x2="505" y2="192" stroke="#334155" />
        {[0, 0.25, 0.5, 0.75, 1].map(tick => <g key={tick}>
            <line x1="56" x2="482" y1={192 - 152 * tick} y2={192 - 152 * tick} stroke="#cbd5e1" />
            <text x="52" y={196 - 152 * tick} textAnchor="end" fontSize="12">{tick}</text>
        </g>)}
        {distribution.map(({value, count}, i) => {
            const x = 62 + slot * (histogram ? value - min : i);
            const inset = histogram ? 0 : slot * 0.15;
            const height = 152 * count / total;
            return <g key={value}>
                <rect x={x + inset} y={192 - height} width={slot - 2 * inset} height={height} fill="#60a5fa" stroke="#1e3a8a" />
                <text x={x + slot / 2} y={185 - height} textAnchor="middle" fontSize="12">{count}/{total}</text>
                <text x={x + slot / 2} y="210" textAnchor="middle" fontSize="12">{value}</text>
            </g>;
        })}
        <text x="272" y="231" textAnchor="middle" fontSize="13">Points scored</text>
    </svg>;
}

type FiniteMode = 'Define' | 'Graph' | 'Calculate' | 'Interpret' | 'Distribution';
export function FiniteRandomVariableTask({mode, data, answer, presentation}: {
    mode: FiniteMode; data: FiniteRandomVariableProblem | DecisionPayoffProblem; answer: boolean; presentation?: 'histogram' | 'bars';
}) {
    if ('profile' in data) return <DecisionPayoffTask mode="Game" data={data} answer={answer} />;
    const finite = data;
    const expected = finite.weightedTotal / finite.total;
    const histogram = presentation === 'histogram';
    const groupEquivalent = finite.distribution.map(({value, count}) => `${value} × ${count}/${finite.total}`).join(' + ');
    const labels = {
        Define: 'Define the score as a random variable',
        Graph: 'Graph the probability distribution',
        Calculate: 'Calculate the expected score',
        Interpret: 'Interpret the expected score',
        Distribution: 'Construct the score distribution'
    };
    return <ExerciseCard title={labels[mode]}>
        {finite.evidence === 'empirical'
            ? <p>A club tracked the points scored in {finite.total} rounds of the same game. Use the recorded counts to model the score.</p>
            : <p>A game spinner has {finite.sectors.length} equal sectors, numbered in order. The score X is the number of points earned on one spin.</p>}
        {mode === 'Define' && <>
            <p>The point values of sectors 1 to {finite.sectors.length}, in order, are {finite.sectors.join(', ')}.
                Assign a value of X to each possible outcome.</p>
            <SectorTable values={finite.sectors} reveal={false} />
            {answer && <WorkedAnswer>
                <SectorTable values={finite.sectors} reveal />
                <p>Each numbered outcome maps to its point value. Different sectors can have equal scores.</p>
            </WorkedAnswer>}
        </>}
        {mode === 'Graph' && <>
            <DistributionTable data={finite} probabilities />
            <p>Draw a {histogram ? 'histogram with bins of width one centered at integer scores' : 'bar graph with separated score categories'}.
                Label the score and probability scales.</p>
            {answer && <WorkedAnswer>
                <DistributionPlot data={finite} histogram={histogram} />
                <p>{histogram ? 'Each unit-width bar has area equal to its score probability. Missing scores have zero probability.'
                    : 'Each bar height is the probability of its score.'}</p>
            </WorkedAnswer>}
        </>}
        {(mode === 'Calculate' || mode === 'Distribution') && <>
            {finite.evidence === 'theoretical'
                ? <p>The sectors award {finite.sectors.join(', ')} points, in order.</p>
                : <DistributionTable data={finite} probabilities={finite.evidence === 'given'} />}
            <p>{mode === 'Calculate' ? 'Find the expected number of points per round. Show how each possible score is weighted.'
                : 'Find the probability of each possible score. Include a check on the total probability.'}</p>
            {answer && <WorkedAnswer>
                <DistributionTable data={finite} probabilities />
                <p>{finite.distribution.map(row => row.count).join(' + ')} = {finite.total}, so the probabilities sum to one.</p>
                {mode === 'Calculate' && <p>Expected score = {groupEquivalent} = {finite.weightedTotal}/{finite.total}
                    {' '}≈ {decimal(expected)} points per round.</p>}
            </WorkedAnswer>}
        </>}
        {mode === 'Interpret' && <>
            <DistributionTable data={finite} probabilities />
            <p>The expected score is {finite.weightedTotal}/{finite.total} points. Explain what this number means for many independent
                plays and whether a single round can produce that score.</p>
            {answer && <WorkedAnswer>
                <p>With many independent rounds under this model, the average approaches {decimal(expected)} points per round.</p>
                <p>{finite.distribution.some(row => row.value === expected)
                    ? 'This score is possible on one round. The expectation describes the average across rounds.'
                    : 'The expectation lies between possible scores and is unavailable as a single-round result.'}</p>
            </WorkedAnswer>}
        </>}
    </ExerciseCard>;
}

function payoff(part: DecisionPayoffProblem['alternatives'][number], total: number) {
    const wins = part.both + part.onlyA;
    return wins * (part.success - part.entry) + (total - wins) * (part.failure - part.entry);
}

export function DecisionPayoffTask({mode, data, answer}: {
    mode: 'Game' | 'Compare' | 'Judge'; data: DecisionPayoffProblem; answer: boolean;
}) {
    const {total, alternatives, profile} = data;
    const displayed = mode === 'Game' ? alternatives.slice(0, 1) : alternatives;
    const isPayoff = mode !== 'Judge' || profile === 'expected';
    const goal = profile === 'event' ? 'a starred outcome' : profile === 'conditional'
        ? 'a starred outcome among striped outcomes' : 'at least one of the starred and striped properties';
    const numerator = (item: typeof alternatives[number]) => profile === 'conditional' ? item.both
        : profile === 'union' ? item.both + item.onlyA + item.onlyB : item.both + item.onlyA;
    const denominator = (item: typeof alternatives[number]) => profile === 'conditional' ? item.both + item.onlyB : total;
    const first = isPayoff ? payoff(alternatives[0], total) / total : numerator(alternatives[0]) / denominator(alternatives[0]);
    const second = isPayoff ? payoff(alternatives[1], total) / total : numerator(alternatives[1]) / denominator(alternatives[1]);
    return <ExerciseCard title={mode === 'Game' ? 'Find the expected net payoff' : isPayoff ? 'Compare expected net returns' : 'Choose the more likely outcome'}>
        <p>{mode === 'Game' ? 'This game spinner has' : 'Each spinner has'} {total} equally likely sectors.
            {' '}{isPayoff ? 'A star wins the starred prize. Every play costs the entry points.' : 'Sectors can be starred, striped, both or neither.'}</p>
        <table className="w-full text-center tabular-nums">
            <thead>{isPayoff
                ? <tr><th>Spinner</th><th>Starred</th><th>Unstarred</th><th>Entry</th><th>Starred prize</th><th>Unstarred prize</th></tr>
                : profile === 'event' ? <tr><th>Spinner</th><th>Probability of a star</th></tr>
                    : <tr><th>Spinner</th><th>Starred only</th><th>Striped only</th><th>Both</th><th>Neither</th></tr>}</thead>
            <tbody>{displayed.map(item => isPayoff ? <tr key={item.name}>
                <th>{item.name}</th><td>{item.both + item.onlyA}</td><td>{total - item.both - item.onlyA}</td>
                <td>{item.entry}</td><td>{item.success}</td><td>{item.failure}</td>
            </tr> : profile === 'event' ? <tr key={item.name}>
                <th>{item.name}</th><td>{item.both + item.onlyA}/{total}</td>
            </tr> : <tr key={item.name}>
                <th>{item.name}</th><td>{item.onlyA}</td><td>{item.onlyB}</td><td>{item.both}</td><td>{item.neither}</td>
            </tr>)}</tbody>
        </table>
        <p>{mode === 'Game' ? 'What is the expected net return in points per play?'
            : isPayoff ? 'Which spinner has the higher expected net return in points per play? Justify your choice.'
                : `Which spinner gives the higher probability of ${goal}? Justify your choice.`}</p>
        {answer && <WorkedAnswer>
            {displayed.map(item => {
                if (isPayoff) {
                    const wins = item.both + item.onlyA;
                    return <p key={item.name}>{item.name} gives ({wins}/{total})({item.success} − {item.entry}) +
                        {' '}({total - wins}/{total})({item.failure} − {item.entry}) =
                        {' '}{payoff(item, total)}/{total} ≈ {decimal(payoff(item, total) / total)} points per play.</p>;
                }
                const num = numerator(item), den = denominator(item);
                return <p key={item.name}>{item.name} gives {profile === 'union'
                    ? `(${item.both + item.onlyA} + ${item.both + item.onlyB} − ${item.both})/${total} = ` : ''}
                    {num}/{den}. {profile === 'conditional' ? `Of the ${den} striped sectors, ${num} are also starred.` : ''}</p>;
            })}
            {mode !== 'Game' && <p>{first === second ? 'The two choices tie on the stated measure.'
                : `${first > second ? alternatives[0].name : alternatives[1].name} is the better choice for the stated goal.`}</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function FairAllocationTask({data, answer}: {data: FairAllocationProblem; answer: boolean}) {
    const {participants, sectors, biasedGroups, draw} = data;
    let cursor = 1;
    const biased = biasedGroups.map(count => {
        const first = cursor;
        cursor += count;
        return Array.from({length: count}, (_, i) => first + i).join(', ');
    });
    return <ExerciseCard title="Choose a fair allocation rule">
        <p>One student will go first. A fair spinner has numbered sectors 1 through {sectors}. The same spinner is used in each rule.</p>
        <table className="w-full text-center tabular-nums">
            <thead><tr><th>Student</th><th>Rule A</th><th>Rule B</th></tr></thead>
            <tbody>{participants.map((name, i) => <tr key={name}>
                <th>{name}</th><td>{2 * i + 1}, {2 * i + 2}</td><td>{biased[i]}</td>
            </tr>)}</tbody>
        </table>
        <p>Which rule gives every student an equal chance? Apply it when the spinner lands on {draw}.</p>
        {answer && <WorkedAnswer>
            <p>Rule A gives each student two of {sectors} equally likely results, a chance of 2/{sectors}.
                Under Rule B, the number of assigned results varies across students.</p>
            <p>With Rule A, result {draw} selects {participants[Math.floor((draw - 1) / 2)]}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
