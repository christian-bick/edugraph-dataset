import {random} from '../../lib/random.ts';
import {compoundCardSuits, decodeCompoundTrials, enumerateCompoundRecords, matchesCompoundCard, matchesCompoundDice} from '../../types/problem-guards/compound-chance.ts';
import type {CompoundBinaryProtocol, CompoundCardCondition, CompoundEventEvidence, CompoundEventIdentificationProblem, CompoundProbabilityProblem,
    CompoundSimulationDesignProblem, CompoundSimulationEstimateProblem, CompoundSimulationProcedure, CompoundTrialEnumerationProblem} from '../../types/problems.ts';
import {makeSignedRational} from '../number/signed-rational-helpers.ts';

const faces = [1, 2, 3, 4, 5, 6];
const totals = [4, 5, 6, 7, 8, 9, 10];
const experiments = ['coin', 'color-spinner', 'number-spinner'] as const;
const colors = ['red', 'black'] as const;
const rankGroups = ['face', 'numbered', 'aces'] as const;
const roundLimits = [2, 3, 4] as const;
const digits = Array.from({length: 10}, (_, index) => index);
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const diceOutcomes = faces.flatMap(first => faces.map(second => [first, second] as const));
const deck = compoundCardSuits.flatMap(suit => Array.from({length: 13}, (_, index) => ({suit, rank: index + 1})));

export function diceEvent(condition: Extract<CompoundEventEvidence, {kind: 'dice'}>['condition']): CompoundEventEvidence {
    const matchingIndices = diceOutcomes.flatMap((pair, index) => matchesCompoundDice(pair, condition) ? [index] : []);
    return {kind: 'dice', condition, outcomes: diceOutcomes, matchingIndices};
}

export function cardEvent(condition: CompoundCardCondition): CompoundEventEvidence {
    const matchingIndices = deck.flatMap((card, index) => matchesCompoundCard(card, condition) ? [index] : []);
    return {kind: 'card', condition, outcomes: deck, matchingIndices};
}

export function compoundProbability(evidence: CompoundEventEvidence): CompoundProbabilityProblem {
    const probability = makeSignedRational(evidence.matchingIndices.length, evidence.outcomes.length);
    return {kind: 'compound-chance', profile: 'probability', probability, evidence};
}

export function identifyCompoundEvent(evidence: CompoundEventEvidence): CompoundEventIdentificationProblem {
    return {kind: 'compound-chance', profile: 'identify', evidence};
}

export function enumerateCompoundTrial(experiment: CompoundTrialEnumerationProblem['experiment'], protocol: CompoundBinaryProtocol): CompoundTrialEnumerationProblem {
    return {kind: 'compound-chance', profile: 'enumerate', experiment, protocol, records: enumerateCompoundRecords(protocol)};
}

function cardCondition(combine: 'and' | 'or'): CompoundCardCondition {
    const color = pick(colors);
    const group = pick(rankGroups);
    return group === 'face' ? {kind: combine === 'and' ? 'color-and-face' : 'color-or-face', color}
        : {kind: combine === 'and' ? 'color-and-rank' : 'color-or-rank', rankGroup: group, color};
}

export function sampleCompoundProbability(kind: 'dice' | 'card'): CompoundProbabilityProblem {
    return compoundProbability(kind === 'dice' ? diceEvent({kind: 'sum', total: pick(totals)}) : cardEvent(cardCondition('and')));
}

export function sampleCompoundIdentification(kind: 'dice' | 'card'): CompoundEventIdentificationProblem {
    return identifyCompoundEvent(kind === 'dice' ? diceEvent({kind: 'both-dice', face: pick(faces)}) : cardEvent(cardCondition('or')));
}

export function sampleCompoundEnumeration(kind: CompoundBinaryProtocol['kind']): CompoundTrialEnumerationProblem {
    const experiment = pick(experiments);
    return enumerateCompoundTrial(experiment, kind === 'fixed' ? {kind, rounds: pick([2, 3] as const)}
        : {kind, maximumRounds: pick(roundLimits), stopOn: pick([0, 1] as const)});
}

const model = {typeADigits: [0, 1, 2, 3], otherDigits: [4, 5, 6, 7, 8, 9], typeAProbability: makeSignedRational(2, 5)};
export const procedures = {
    fixed: {kind: 'fixed-donors', model, trialLength: 3},
    stopped: {kind: 'stopped-donors', model, qualifyingPosition: 4},
    card: {kind: 'card', deck, condition: {kind: 'color-and-face', color: 'red'}}
} as const satisfies Record<string, CompoundSimulationProcedure>;

const donorFrames = [{length: 2, position: 3}, {length: 3, position: 4}, {length: 4, position: 5}] as const;

export function designCompoundSimulation(method: keyof typeof procedures | 'open'): CompoundSimulationDesignProblem {
    if (method === 'card') return {kind: 'compound-chance', profile: 'design', procedures: [{kind: 'card', deck, condition: cardCondition('and')}]};
    const count = pick([2, 3, 4, 5, 6]);
    const start = pick(digits);
    const stride = pick([1, 3, 7, 9]);
    const typeADigits = Array.from({length: count}, (_, index) => (start + index * stride) % 10).sort((a, b) => a - b);
    const model = {typeADigits, otherDigits: digits.filter(digit => !typeADigits.includes(digit)), typeAProbability: makeSignedRational(count, 10)};
    const {length, position} = pick(donorFrames);
    const fixed = {kind: 'fixed-donors', model, trialLength: length} as const;
    const stopped = {kind: 'stopped-donors', model, qualifyingPosition: position} as const;
    return {kind: 'compound-chance', profile: 'design', procedures: method === 'open' ? [fixed, stopped] : [method === 'fixed' ? fixed : stopped]};
}

export function estimateCompoundSimulation(procedure: CompoundSimulationProcedure, tape: readonly number[]):
    CompoundSimulationEstimateProblem | null {
    const [first, ...rest] = decodeCompoundTrials(procedure, tape);
    if (!first) return null;
    const trials = [first, ...rest] as const;
    const hits = trials.filter(trial => trial.hit).length;
    const completedTrials = trials.length;
    return {kind: 'compound-chance', profile: 'estimate', procedure, tape, trials,
        frequency: {hits, completedTrials, estimate: makeSignedRational(hits, completedTrials)}};
}
