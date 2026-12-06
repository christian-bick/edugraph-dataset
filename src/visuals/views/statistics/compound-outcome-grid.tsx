import type {CompoundCard, CompoundCardCondition, CompoundEventEvidence} from '../../../types/problems.ts';

const faces = [1, 2, 3, 4, 5, 6];
const faceNames = ['ones', 'twos', 'threes', 'fours', 'fives', 'sixes'];
const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const suits = [
    {key: 'clubs', label: 'Clubs', color: 'Black'},
    {key: 'diamonds', label: 'Diamonds', color: 'Red'},
    {key: 'hearts', label: 'Hearts', color: 'Red'},
    {key: 'spades', label: 'Spades', color: 'Black'}
] as const satisfies readonly {key: CompoundCard['suit']; label: string; color: string}[];

export function compoundCardRankName(condition: CompoundCardCondition): string {
    return !('rankGroup' in condition) ? 'a face card' : condition.rankGroup === 'aces' ? 'an ace' : 'a card numbered 2 through 10';
}

export function compoundEventDescription(evidence: CompoundEventEvidence): string {
    const {condition} = evidence;
    switch (condition.kind) {
        case 'sum': return `The dice add up to ${condition.total}.`;
        case 'both-dice': return `You roll double ${faceNames[condition.face - 1]}.`;
        case 'color-and-face': return `You draw a ${condition.color} face card.`;
        case 'color-or-face': return `You draw a ${condition.color} card or a face card, including a card that is both.`;
        case 'color-and-rank': return `You draw a ${condition.color} card that is also ${compoundCardRankName(condition)}.`;
        case 'color-or-rank': return `You draw a ${condition.color} card or ${compoundCardRankName(condition)}, including a card that is both.`;
    }
}

export function compoundEventRule(evidence: CompoundEventEvidence): string {
    const {condition} = evidence;
    switch (condition.kind) {
        case 'sum': return `The two entries in each highlighted pair have a sum of ${condition.total}.`;
        case 'both-dice': return `In each highlighted pair, the red die is ${condition.face} and the blue die is ${condition.face}.`;
        case 'color-and-face': return `Each highlighted card is ${condition.color} and has rank J, Q, or K.`;
        case 'color-or-face': return `A card qualifies if it is ${condition.color} or its rank is J, Q, or K. A card meeting both conditions is marked once.`;
        case 'color-and-rank': return `Each highlighted card is ${condition.color} and is ${compoundCardRankName(condition)}.`;
        case 'color-or-rank': return `A card qualifies if it is ${condition.color} or is ${compoundCardRankName(condition)}. A card meeting both conditions is marked once.`;
    }
}

export function CompoundExperiment({evidence}: {evidence: CompoundEventEvidence}) {
    return evidence.kind === 'dice'
        ? <>Roll two independent fair dice, one red and one blue. Record the ordered pair (red, blue) for the trial.</>
        : <>Draw one card at random from a standard deck. The face cards are J, Q, and K.</>;
}

function OutcomeCell({label, selected, title}: {label: string; selected: boolean; title?: string}) {
    return <td className={selected
        ? 'border border-emerald-500 bg-emerald-100 p-1.5 text-center font-bold text-emerald-950'
        : 'border border-slate-200 bg-white p-1.5 text-center'}
        aria-label={selected ? `${title ?? label}, in the event` : title}
        data-role={selected ? 'compound-outcome-hit' : 'compound-outcome'}>{label}</td>;
}

function DiceOutcomeGrid({evidence, hits}: {evidence: Extract<CompoundEventEvidence, {kind: 'dice'}>; hits: ReadonlySet<number>}) {
    const byPair = new Map(evidence.outcomes.map(([red, blue], index) => [`${red},${blue}`, index]));
    return <table className="w-full table-fixed border-collapse text-sm tabular-nums" data-role="compound-outcome-grid">
        <caption className="p-1 text-center font-semibold">Blue die</caption>
        <thead className="bg-slate-100">
            <tr>
                <th scope="col" className="border border-slate-200 p-1.5 text-left">Red die</th>
                {faces.map(blue => <th scope="col" key={blue} className="border border-slate-200 p-1.5">{blue}</th>)}
            </tr>
        </thead>
        <tbody>
            {faces.map(red => <tr key={red}>
                <th scope="row" className="border border-slate-200 bg-slate-100 p-1.5">{red}</th>
                {faces.map(blue => <OutcomeCell key={blue} label={`(${red}, ${blue})`} selected={hits.has(byPair.get(`${red},${blue}`)!)} />)}
            </tr>)}
        </tbody>
    </table>;
}

function CardOutcomeGrid({evidence, hits}: {evidence: Extract<CompoundEventEvidence, {kind: 'card'}>; hits: ReadonlySet<number>}) {
    const byCard = new Map(evidence.outcomes.map(({suit, rank}, index) => [`${suit}-${rank}`, index]));
    return <table className="w-full table-fixed border-collapse text-sm" data-role="compound-outcome-grid">
        <thead className="bg-slate-100">
            <tr>
                <th scope="col" className="w-[100px] border border-slate-200 p-2 text-left">Suit</th>
                {ranks.map(rank => <th scope="col" key={rank} className="border border-slate-200 p-1.5">{rank}</th>)}
            </tr>
        </thead>
        <tbody>
            {suits.map(({key, label, color}) => <tr key={key}>
                <th scope="row" className="border border-slate-200 bg-slate-100 p-1.5 text-left">
                    {label} <span className={color === 'Red' ? 'block font-normal text-red-700' : 'block font-normal text-slate-700'}>{color}</span>
                </th>
                {ranks.map((rank, index) => <OutcomeCell key={rank} label={rank} title={`${rank} of ${label}`}
                    selected={hits.has(byCard.get(`${key}-${index + 1}`)!)} />)}
            </tr>)}
        </tbody>
    </table>;
}

export function CompoundOutcomeGrid({evidence, reveal}: {evidence: CompoundEventEvidence; reveal: boolean}) {
    const hits = new Set(reveal ? evidence.matchingIndices : []);
    return <div className="mt-4 overflow-x-auto">{evidence.kind === 'dice'
        ? <DiceOutcomeGrid evidence={evidence} hits={hits} />
        : <CardOutcomeGrid evidence={evidence} hits={hits} />}</div>;
}
