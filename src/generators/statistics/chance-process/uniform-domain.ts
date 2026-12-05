import {qualifyingUniformIndices} from '../../../types/problem-guards/chance-process.ts';
import type {ChanceProcessProblem, ChanceSpinner, UniformChanceRule} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {spinnerColors} from './domain.ts';

export const uniformSizes = [3, 4, 5, 6];
export const uniformEventSizes = [4, 5, 6];

function uniformSpinner(labels: readonly string[]): ChanceSpinner {
    const probability = makeSignedRational(1, labels.length);
    return {kind: 'spinner', outcomes: labels.map(label => ({id: label.toLowerCase(), label, probability}))};
}

export function constructUniformModel(size: number, offset: number): Extract<ChanceProcessProblem, {profile: 'construct-uniform-model'}> {
    const labels = Array.from({length: size}, (_, index) => spinnerColors[(offset + index) % spinnerColors.length]!);
    const experiment = uniformSpinner(labels);
    return {kind: 'chance-process', profile: 'construct-uniform-model', experiment,
        uniformMass: makeSignedRational(1, size), totalProbability: makeSignedRational(1, 1)};
}

export function uniformRules(size: number): readonly UniformChanceRule[] {
    return [{kind: 'even'}, {kind: 'odd'}, ...Array.from({length: size - 2}, (_, index) => ({kind: 'below', threshold: index + 3} as const))];
}

export function uniformEventProbability(size: number, rule: UniformChanceRule): Extract<ChanceProcessProblem, {profile: 'uniform-event-probability'}> {
    const experiment = uniformSpinner(Array.from({length: size}, (_, index) => String(index + 1)));
    const outcomeIndices = qualifyingUniformIndices(size, rule);
    const description = rule.kind === 'below' ? `a number below ${rule.threshold}` : `an ${rule.kind} number`;
    return {kind: 'chance-process', profile: 'uniform-event-probability', experiment, rule,
        assignment: {id: 'event', label: `Land on ${description}`, outcomeIndices, probability: makeSignedRational(outcomeIndices.length, size)},
        countLaw: {favorableCount: outcomeIndices.length, totalCount: size}};
}
