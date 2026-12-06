import type {CompoundCard, CompoundEventEvidence, CompoundEventIdentificationProblem, CompoundProbabilityProblem,
    CompoundTrialEnumerationProblem} from '../../../types/problems.ts';

const faces = [1, 2, 3, 4, 5, 6];
const diceOutcomes = faces.flatMap(red => faces.map(blue => [red, blue] as const));
const suits = ['clubs', 'diamonds', 'hearts', 'spades'] as const;
const deck: CompoundCard[] = suits.flatMap(suit => Array.from({length: 13}, (_, index) => ({suit, rank: index + 1})));

const sumOfSeven: CompoundEventEvidence = {
    kind: 'dice',
    condition: {kind: 'sum', total: 7},
    outcomes: diceOutcomes,
    matchingIndices: [5, 10, 15, 20, 25, 30]
};

const redFace: CompoundEventEvidence = {
    kind: 'card',
    condition: {kind: 'color-and-face', color: 'red'},
    outcomes: deck,
    matchingIndices: [23, 24, 25, 36, 37, 38]
};

const doubles: CompoundEventEvidence = {
    kind: 'dice',
    condition: {kind: 'both-dice', face: 6},
    outcomes: diceOutcomes,
    matchingIndices: [35]
};

const redOrFace: CompoundEventEvidence = {
    kind: 'card',
    condition: {kind: 'color-or-face', color: 'red'},
    outcomes: deck,
    matchingIndices: [10, 11, 12, ...Array.from({length: 26}, (_, index) => index + 13), 49, 50, 51]
};

export const diceProbability: CompoundProbabilityProblem = {
    kind: 'compound-chance', profile: 'probability', evidence: sumOfSeven, probability: {numerator: 1, denominator: 6}
};
export const cardProbability: CompoundProbabilityProblem = {
    kind: 'compound-chance', profile: 'probability', evidence: redFace, probability: {numerator: 3, denominator: 26}
};
export const blackAceProbability: CompoundProbabilityProblem = {
    kind: 'compound-chance', profile: 'probability', probability: {numerator: 1, denominator: 26},
    evidence: {kind: 'card', condition: {kind: 'color-and-rank', color: 'black', rankGroup: 'aces'}, outcomes: deck, matchingIndices: [0, 39]}
};
export const diceIdentification: CompoundEventIdentificationProblem = {kind: 'compound-chance', profile: 'identify', evidence: doubles};
export const cardIdentification: CompoundEventIdentificationProblem = {kind: 'compound-chance', profile: 'identify', evidence: redOrFace};
export const redOrAceIdentification: CompoundEventIdentificationProblem = {
    kind: 'compound-chance', profile: 'identify',
    evidence: {kind: 'card', condition: {kind: 'color-or-rank', color: 'red', rankGroup: 'aces'}, outcomes: deck,
        matchingIndices: [0, ...Array.from({length: 26}, (_, index) => index + 13), 39]}
};
export const fixedEnumeration: CompoundTrialEnumerationProblem = {
    kind: 'compound-chance', profile: 'enumerate', experiment: 'coin',
    protocol: {kind: 'fixed', rounds: 2}, records: [[0, 0], [0, 1], [1, 0], [1, 1]]
};
export const stoppingEnumeration: CompoundTrialEnumerationProblem = {
    kind: 'compound-chance', profile: 'enumerate', experiment: 'coin',
    protocol: {kind: 'stopped', maximumRounds: 2, stopOn: 0}, records: [[0], [1, 0], [1, 1]]
};
export const stoppingSpinnerEnumeration: CompoundTrialEnumerationProblem = {
    kind: 'compound-chance', profile: 'enumerate', experiment: 'number-spinner',
    protocol: {kind: 'stopped', maximumRounds: 4, stopOn: 1}, records: [[0, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1], [0, 1], [1]]
};
