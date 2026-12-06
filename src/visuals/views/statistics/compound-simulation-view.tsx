import type {ReactNode} from 'react';
import {isCompoundCardConjunction} from '../../../types/problem-guards/compound-chance.ts';
import type {CompoundCard, CompoundSimulationEstimateProblem, CompoundSimulationProcedure, CompoundSimulationTrial} from '../../../types/problems.ts';
import {compoundCardRankName} from './compound-outcome-grid.tsx';

type CardProcedure = Extract<CompoundSimulationProcedure, {kind: 'card'}>;
const lengthWords = {2: 'two', 3: 'three', 4: 'four'} as const;

export function SimulationCard({title, children}: {title: string; children: ReactNode}) {
    return <main className="w-[900px] max-w-[96vw] space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">{title}</h1>{children}
    </main>;
}

export function SimulationEvent({procedure}: {procedure: CompoundSimulationProcedure}) {
    if (procedure.kind === 'card') {
        const {color} = procedure.condition;
        if ('rankGroup' in procedure.condition) {
            return <p>One card is drawn at random from a standard deck. The event is drawing a {color} card
                {' '}{isCompoundCardConjunction(procedure.condition) ? 'that is also' : 'or'} {compoundCardRankName(procedure.condition)}.</p>;
        }
        const {kind} = procedure.condition;
        return <p>One card is drawn at random from a standard deck. The event is drawing a card that is {kind === 'color-and-face'
            ? <><strong>{color}</strong> and a <strong>face card</strong></>
            : <><strong>{color}</strong> or a <strong>face card</strong>, including cards that are both</>}.</p>;
    }
    const {numerator, denominator} = procedure.model.typeAProbability;
    const position = procedure.kind === 'fixed-donors' ? procedure.trialLength + 1 : procedure.qualifyingPosition;
    return <p>Each donor independently has probability {numerator}/{denominator} of having type A blood ({100 * numerator / denominator}%).
        {' '}The event is finding the first type-A donor at position {position} or later.</p>;
}

const code = (index: number) => String(index).padStart(2, '0');

function CardDigitMapping({procedure}: {procedure: CardProcedure}) {
    const suits = [...new Set(procedure.deck.map(card => card.suit))];
    return <>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-role="card-digit-map">
            {suits.map(suit => {
                const first = procedure.deck.findIndex(card => card.suit === suit);
                const last = procedure.deck.findLastIndex(card => card.suit === suit);
                return <div key={suit} className="rounded border border-slate-200 bg-white p-2 text-center">
                    <span className="font-mono font-semibold">{code(first)}–{code(last)}</span><br />{suit}
                </div>;
            })}
        </div>
        <p>Within each block, the cards are A, 2 through 10, J, Q, K in order. J, Q and K are the face cards. Hearts and diamonds are red. Clubs and spades are black.</p>
        <p>Read nonoverlapping pairs from left to right. Skip pairs from 52 through 99. Each accepted pair gives one card and completes one trial.</p>
        <p>{isCompoundCardConjunction(procedure.condition)
            ? `Count a hit only when the card is both ${procedure.condition.color} and ${compoundCardRankName(procedure.condition)}.`
            : `Count a hit when the card is ${procedure.condition.color}, ${compoundCardRankName(procedure.condition)}, or both. Count each card at most once.`}</p>
    </>;
}

export function SimulationProtocol({procedure}: {procedure: CompoundSimulationProcedure}) {
    if (procedure.kind === 'card') return <div className="space-y-2" data-role="simulation-protocol"><CardDigitMapping procedure={procedure} /></div>;
    const donorList = procedure.kind === 'fixed-donors'
        ? Array.from({length: procedure.trialLength - 1}, (_, index) => `donor ${index + 1}`).join(', ') + ` and donor ${procedure.trialLength}`
        : '';
    return <div className="space-y-2" data-role="simulation-protocol">
        <dl className="flex flex-wrap gap-3" data-role="donor-digit-map">
            <div className="rounded border border-slate-200 bg-white p-2"><dt className="font-semibold">Type A</dt><dd className="font-mono">{procedure.model.typeADigits.join(' ')}</dd></div>
            <div className="rounded border border-slate-200 bg-white p-2"><dt className="font-semibold">Not type A</dt><dd className="font-mono">{procedure.model.otherDigits.join(' ')}</dd></div>
        </dl>
        {procedure.kind === 'fixed-donors' ? <p>Use exactly {procedure.trialLength} consecutive digits per trial. Count one hit if {donorList} are all non-A.</p>
            : <p>Read one digit per donor until the first A completes the trial. Count one hit if that A occurs at position {procedure.qualifyingPosition} or later.</p>}
    </div>;
}

const cardName = (card: CompoundCard) => `${({1: 'A', 11: 'J', 12: 'Q', 13: 'K'} as Record<number, string>)[card.rank] ?? card.rank} of ${card.suit}`;

function CardCodes({digits, accepted}: {digits: readonly number[]; accepted: boolean}) {
    const pairs = Array.from({length: Math.floor(digits.length / 2)}, (_, index) => digits.slice(index * 2, index * 2 + 2).join(''));
    return <>{pairs.map((pair, index) => <span key={index} data-role={accepted && index === pairs.length - 1 ? 'card-accepted-code' : 'card-skipped-code'}
        className="mr-2 inline-block font-mono">{pair} {accepted && index === pairs.length - 1 ? 'accepted' : 'skipped'}</span>)}
        {digits.length % 2 !== 0 && <span className="font-mono" data-role="card-unpaired-digit">{digits.at(-1)} unpaired</span>}
    </>;
}

function TrialReadout({procedure, trial, tape}: {procedure: CompoundSimulationProcedure; trial: CompoundSimulationTrial; tape: readonly number[]}) {
    const digits = tape.slice(trial.start, trial.end);
    if (procedure.kind === 'card' && trial.kind === 'card') {
        const card = procedure.deck[trial.cardIndex]!;
        const color = card.suit === 'hearts' || card.suit === 'diamonds' ? 'red' : 'black';
        const rank = 'rankGroup' in procedure.condition
            ? card.rank >= 11 ? 'face card' : card.rank === 1 ? 'ace' : 'numbered card'
            : card.rank >= 11 ? 'face card' : 'not a face card';
        return <><CardCodes digits={digits} accepted /><span>{cardName(card)} ({color}, {rank})</span></>;
    }
    if (procedure.kind !== 'card' && trial.kind === 'donors') {
        return <><span className="font-mono">{digits.join(' ')} → {trial.observations.join(', ')}</span>
            {procedure.kind === 'stopped-donors' && <span> · First A at {trial.observations.length}</span>}</>;
    }
    throw new Error('The recorded trial does not match the supplied simulation procedure.');
}

export function SimulationTrialWork({data}: {data: CompoundSimulationEstimateProblem}) {
    const {procedure, tape, trials, frequency} = data;
    const tail = tape.slice(trials.at(-1)!.end);
    const {hits, completedTrials, estimate} = frequency;
    return <section className="space-y-3" data-role="simulation-trial-work">
        <table className="w-full text-left text-base">
            <thead className="bg-slate-200"><tr><th className="p-2" scope="col">Trial</th><th className="p-2" scope="col">Tape positions and outcomes</th><th className="p-2" scope="col">Hit?</th></tr></thead>
            <tbody>{trials.map((trial, index) => <tr key={trial.start} className="border-b border-slate-200 bg-white" data-role="completed-simulation-trial">
                <th scope="row" className="p-2">{index + 1}</th>
                <td className="p-2"><span className="mr-3 font-semibold">{trial.start + 1}{trial.end > trial.start + 1 && `–${trial.end}`}</span>
                    <TrialReadout procedure={procedure} trial={trial} tape={tape} /></td>
                <td className="p-2 font-semibold" data-role="trial-hit">{trial.hit ? 'Yes' : 'No'}</td>
            </tr>)}</tbody>
        </table>
        {tail.length > 0 && <p className="rounded border border-amber-300 bg-amber-50 p-2" data-role="unfinished-simulation-tail">
            <strong>Unfinished tape:</strong>{' '}{procedure.kind === 'card' ? <CardCodes digits={tail} accepted={false} /> : <span className="font-mono">{tail.join(' ')}</span>}.
            {' '}{procedure.kind === 'fixed-donors' ? `Fewer than ${lengthWords[procedure.trialLength]} digits remain.` : procedure.kind === 'stopped-donors'
                ? 'There is no type A in these remaining digits.' : 'No accepted card code remains.'} Exclude this suffix from the count.
        </p>}
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900" data-role="simulation-relative-frequency">
            <p>{hits} {hits === 1 ? 'hit' : 'hits'} in {completedTrials} completed trials.</p>
            <p className="text-xl font-semibold">Estimated probability = {hits} ÷ {completedTrials} = {estimate.denominator === 1
                ? estimate.numerator : `${estimate.numerator}/${estimate.denominator}`}</p>
        </div>
    </section>;
}
