import {expect, it} from 'vitest';
import {isChanceProcessProblem} from './chance-process.ts';

const experiment = {kind: 'spinner', outcomes: [
    {id: 'blue', label: 'Blue', probability: {numerator: 1, denominator: 10}},
    {id: 'green', label: 'Green', probability: {numerator: 1, denominator: 5}},
    {id: 'yellow', label: 'Yellow', probability: {numerator: 1, denominator: 5}},
    {id: 'red', label: 'Red', probability: {numerator: 1, denominator: 2}}
]};

it('rejects incomplete or nonpositive model masses and contradictions in the exact assigned subset', () => {
    const assignment = {id: 'event', label: 'Land on blue', outcomeIndices: [0], probability: {numerator: 1, denominator: 10}};
    const data = {kind: 'chance-process', profile: 'interpret-likelihood', experiment, assignment, likelihood: 'near-zero'};
    expect(isChanceProcessProblem(data)).toBe(true);
    expect(isChanceProcessProblem({...data, likelihood: 'impossible'})).toBe(false);
    expect(isChanceProcessProblem({...data, assignment: {...assignment, outcomeIndices: [0, 0]}})).toBe(false);
    expect(isChanceProcessProblem({...data, assignment: {...assignment, outcomeIndices: [4]}})).toBe(false);
    expect(isChanceProcessProblem({...data, assignment: {...assignment, probability: {numerator: 1, denominator: 5}}})).toBe(false);
    expect(isChanceProcessProblem({...data, experiment: {...experiment, outcomes: experiment.outcomes.slice(1)}})).toBe(false);
    const outcomes = [{...experiment.outcomes[0], probability: {numerator: 0, denominator: 1}}, ...experiment.outcomes.slice(1)];
    expect(isChanceProcessProblem({...data, experiment: {...experiment, outcomes}})).toBe(false);
});

it('requires every named event once, in ascending groups tied exactly by probability', () => {
    const assignments = experiment.outcomes.map(({id, label, probability}, index) => ({id, label, probability, outcomeIndices: [index]}));
    const data = {kind: 'chance-process', profile: 'order-likelihood', experiment, assignments,
        ascending: [['blue'], ['green', 'yellow'], ['red']]};
    expect(isChanceProcessProblem(data)).toBe(true);
    expect(isChanceProcessProblem({...data, ascending: [['blue'], ['yellow', 'green'], ['red']]})).toBe(true);
    expect(isChanceProcessProblem({...data, ascending: [['blue'], ['green', 'green'], ['red']]})).toBe(false);
    expect(isChanceProcessProblem({...data, ascending: [['green', 'yellow'], ['blue'], ['red']]})).toBe(false);
    expect(isChanceProcessProblem({...data, ascending: [['blue'], ['green'], ['yellow'], ['red']]})).toBe(false);
    expect(isChanceProcessProblem({...data, assignments: [assignments[0], assignments[0], assignments[1], assignments[3]]})).toBe(false);
});
