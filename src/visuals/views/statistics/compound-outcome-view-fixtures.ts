import type {CompoundCard, CompoundChanceProblem, CompoundEventEvidence} from '../../../types/problems.ts';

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

export const diceProbability: CompoundChanceProblem = {
    kind: 'compound-chance', profile: 'probability', evidence: sumOfSeven, probability: {numerator: 1, denominator: 6}
};
export const cardProbability: CompoundChanceProblem = {
    kind: 'compound-chance', profile: 'probability', evidence: redFace, probability: {numerator: 3, denominator: 26}
};
export const diceIdentification: CompoundChanceProblem = {kind: 'compound-chance', profile: 'identify', evidence: doubles};
export const cardIdentification: CompoundChanceProblem = {kind: 'compound-chance', profile: 'identify', evidence: redOrFace};
export const fixedEnumeration: CompoundChanceProblem = {
    kind: 'compound-chance', profile: 'enumerate', protocol: 'two-tosses', records: [['H', 'H'], ['H', 'T'], ['T', 'H'], ['T', 'T']]
};
export const stoppingEnumeration: CompoundChanceProblem = {
    kind: 'compound-chance', profile: 'enumerate', protocol: 'heads-or-two', records: [['H'], ['T', 'H'], ['T', 'T']]
};
