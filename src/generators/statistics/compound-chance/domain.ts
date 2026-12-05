import {compoundCardSuits, compoundCoinRecords, decodeCompoundTrials, matchesCompoundCard, matchesCompoundDice} from '../../../types/problem-guards/compound-chance.ts';
import type {CompoundChanceProblem, CompoundEventEvidence, CompoundSimulationProcedure} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';

const faces = [1, 2, 3, 4, 5, 6];
const diceOutcomes = faces.flatMap(first => faces.map(second => [first, second] as const));
const deck = compoundCardSuits.flatMap(suit => Array.from({length: 13}, (_, index) => ({suit, rank: index + 1})));

function diceEvent(condition: Extract<CompoundEventEvidence, {kind: 'dice'}>['condition']): CompoundEventEvidence {
    const matchingIndices = diceOutcomes.flatMap((pair, index) => matchesCompoundDice(pair, condition) ? [index] : []);
    return {kind: 'dice', condition, outcomes: diceOutcomes, matchingIndices};
}

function cardEvent(kind: 'color-and-face' | 'color-or-face'): CompoundEventEvidence {
    const condition = {kind, color: 'red'} as const;
    const matchingIndices = deck.flatMap((card, index) => matchesCompoundCard(card, condition) ? [index] : []);
    return {kind: 'card', condition, outcomes: deck, matchingIndices};
}

export function compoundProbability(kind: 'dice' | 'card'): Extract<CompoundChanceProblem, {profile: 'probability'}> {
    const evidence = kind === 'dice' ? diceEvent({kind: 'sum', total: 7}) : cardEvent('color-and-face');
    const probability = makeSignedRational(evidence.matchingIndices.length, evidence.outcomes.length);
    return {kind: 'compound-chance', profile: 'probability', probability, evidence};
}

export function identifyCompoundEvent(kind: 'dice' | 'card'): Extract<CompoundChanceProblem, {profile: 'identify'}> {
    const evidence = kind === 'dice' ? diceEvent({kind: 'both-dice', face: 6}) : cardEvent('color-or-face');
    return {kind: 'compound-chance', profile: 'identify', evidence};
}

export function enumerateCompoundTrial(protocol: keyof typeof compoundCoinRecords): Extract<CompoundChanceProblem, {profile: 'enumerate'}> {
    return {kind: 'compound-chance', profile: 'enumerate', protocol, records: compoundCoinRecords[protocol]};
}

const model = {typeADigits: [0, 1, 2, 3], otherDigits: [4, 5, 6, 7, 8, 9], typeAProbability: makeSignedRational(2, 5)};
export const procedures = {
    fixed: {kind: 'fixed-donors', model, trialLength: 3},
    stopped: {kind: 'stopped-donors', model, qualifyingPosition: 4},
    card: {kind: 'card', deck, condition: {kind: 'color-and-face', color: 'red'}}
} as const satisfies Record<string, CompoundSimulationProcedure>;

export function designCompoundSimulation(method: keyof typeof procedures | 'open'): Extract<CompoundChanceProblem, {profile: 'design'}> {
    return {kind: 'compound-chance', profile: 'design', procedures: method === 'open' ? [procedures.fixed, procedures.stopped] : [procedures[method]]};
}

export function estimateCompoundSimulation(procedure: CompoundSimulationProcedure, tape: readonly number[]):
    Extract<CompoundChanceProblem, {profile: 'estimate'}> | null {
    const [first, ...rest] = decodeCompoundTrials(procedure, tape);
    if (!first) return null;
    const trials = [first, ...rest] as const;
    const hits = trials.filter(trial => trial.hit).length;
    const completedTrials = trials.length;
    return {kind: 'compound-chance', profile: 'estimate', procedure, tape, trials,
        frequency: {hits, completedTrials, estimate: makeSignedRational(hits, completedTrials)}};
}
