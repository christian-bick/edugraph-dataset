import {expect, it} from 'vitest';
import {compoundCardSuits, isCompoundChanceProblem} from './compound-chance.ts';

const deck = compoundCardSuits.flatMap(suit => Array.from({length: 13}, (_, index) => ({suit, rank: index + 1})));
const condition = {kind: 'color-and-face', color: 'red'} as const;
const model = {typeADigits: [0, 1, 2, 3], otherDigits: [4, 5, 6, 7, 8, 9], typeAProbability: {numerator: 2, denominator: 5}};
const fixed = {kind: 'fixed-donors', model, trialLength: 3};
const stopped = {kind: 'stopped-donors', model, qualifyingPosition: 4};

it('requires a complete counting universe, exact membership and reduced favorable probability', () => {
    const evidence = {kind: 'card', condition, outcomes: deck, matchingIndices: [23, 24, 25, 36, 37, 38]};
    const data = {kind: 'compound-chance', profile: 'probability', evidence, probability: {numerator: 3, denominator: 26}};
    expect(isCompoundChanceProblem(data)).toBe(true);
    expect(isCompoundChanceProblem({...data, probability: {numerator: 6, denominator: 52}})).toBe(false);
    expect(isCompoundChanceProblem({...data, probability: {numerator: 1, denominator: 6}})).toBe(false);
    expect(isCompoundChanceProblem({...data, evidence: {...evidence, matchingIndices: [23, 24, 25, 36, 37, 39]}})).toBe(false);
    expect(isCompoundChanceProblem({...data, evidence: {...evidence, outcomes: [...deck.slice(1), deck[2]]}})).toBe(false);
    expect(isCompoundChanceProblem({...data, profile: 'identify'})).toBe(false);
});

it('rejects duplicate or nonterminal coin records while allowing a different listing order', () => {
    const data = {kind: 'compound-chance', profile: 'enumerate', experiment: 'coin',
        protocol: {kind: 'stopped', maximumRounds: 2, stopOn: 0}, records: [[1, 1], [0], [1, 0]]};
    expect(isCompoundChanceProblem(data)).toBe(true);
    expect(isCompoundChanceProblem({...data, records: [[1, 1], [0], [0]]})).toBe(false);
    expect(isCompoundChanceProblem({...data, records: [[1, 1], [0, 0], [1, 0]]})).toBe(false);
});

it('requires the complete uniform code mapping, including canonical card codes', () => {
    const design = {kind: 'compound-chance', profile: 'design', procedures: [fixed, stopped]};
    expect(isCompoundChanceProblem(design)).toBe(true);
    expect(isCompoundChanceProblem({...design, procedures: [fixed, fixed]})).toBe(false);
    const incompatible = {...model, typeADigits: [1, 2, 3, 4], otherDigits: [0, 5, 6, 7, 8, 9]};
    expect(isCompoundChanceProblem({...design, procedures: [fixed, {...stopped, model: incompatible}]})).toBe(false);
    expect(isCompoundChanceProblem({...design, procedures: [{...fixed, model: {...model, otherDigits: [3, 5, 6, 7, 8, 9]}}]})).toBe(false);
    expect(isCompoundChanceProblem({...design, procedures: [fixed, {...stopped, qualifyingPosition: 3}]})).toBe(false);
    expect(isCompoundChanceProblem({...design, procedures: [{...stopped, qualifyingPosition: 2}]})).toBe(false);
    expect(isCompoundChanceProblem({...design, procedures: [{kind: 'card', deck, condition}]})).toBe(true);
    expect(isCompoundChanceProblem({...design, procedures: [{kind: 'card', deck: [...deck.slice(1), deck[0]], condition}]})).toBe(false);
});

it('requires every closed trial with its actual span, outcome, and estimate', () => {
    const data = {kind: 'compound-chance', profile: 'estimate', procedure: stopped, tape: [9, 9, 9, 0, 1, 9],
        trials: [{kind: 'donors', start: 0, end: 4, observations: ['non-A', 'non-A', 'non-A', 'A'], hit: true},
            {kind: 'donors', start: 4, end: 5, observations: ['A'], hit: false}],
        frequency: {hits: 1, completedTrials: 2, estimate: {numerator: 1, denominator: 2}}};
    expect(isCompoundChanceProblem(data)).toBe(true);
    expect(isCompoundChanceProblem({...data, tape: [...data.tape, 0]})).toBe(false);
    expect(isCompoundChanceProblem({...data, tape: [NaN, ...data.tape.slice(1)]})).toBe(false);
    expect(isCompoundChanceProblem({...data, trials: [{...data.trials[0], hit: false}, data.trials[1]]})).toBe(false);
    expect(isCompoundChanceProblem({...data, trials: [{...data.trials[0], end: 5}, data.trials[1]]})).toBe(false);
    expect(isCompoundChanceProblem({...data, frequency: {...data.frequency, completedTrials: 3}})).toBe(false);
    expect(isCompoundChanceProblem({...data, frequency: {...data.frequency, estimate: {numerator: 2, denominator: 3}}})).toBe(false);
});
