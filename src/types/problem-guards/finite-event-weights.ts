import type {FiniteEventRule, FiniteEventWeightsProblem} from '../finite-event-weights.ts';
import {isDenseArray, isRecord} from './values.ts';

export function isFiniteEventMember(number: number, rule: FiniteEventRule): boolean {
    switch (rule.kind) {
        case 'even': return number % 2 === 0;
        case 'odd': return number % 2 === 1;
        case 'below': return number < rule.threshold;
        case 'above': return number > rule.threshold;
    }
}

function isRule(value: unknown): value is FiniteEventRule {
    return isRecord(value) && (value.kind === 'even' || value.kind === 'odd'
        || ((value.kind === 'above' || value.kind === 'below') && Number.isSafeInteger(value.threshold)));
}

export function isFiniteEventWeightsProblem(value: unknown): value is FiniteEventWeightsProblem {
    if (!isRecord(value) || value.kind !== 'finite-event-weights'
        || (value.distribution !== 'uniform' && value.distribution !== 'weighted')
        || !isDenseArray(value.outcomes) || value.outcomes.length < 4 || value.outcomes.length > 10
        || !isRecord(value.event) || !isDenseArray(value.event.outcomeNumbers) || !isRule(value.event.rule)
        || ![4, 5, 8, 10, 100].some(total => total === value.totalWeight)) return false;
    const {rule, outcomeNumbers: expected} = value.event;
    let sum = 0, selectedWeight = 0, firstWeight = 0, uneven = false;
    const selected: number[] = [];
    for (const [index, outcome] of value.outcomes.entries()) {
        if (!isRecord(outcome) || outcome.number !== index + 1
            || typeof outcome.weight !== 'number' || !Number.isSafeInteger(outcome.weight) || outcome.weight <= 0
            || (value.distribution === 'uniform' && outcome.weight !== 1)) return false;
        if (index === 0) firstWeight = outcome.weight;
        else if (outcome.weight !== firstWeight) uneven = true;
        sum += outcome.weight;
        if (isFiniteEventMember(outcome.number, rule)) {
            selected.push(outcome.number);
            selectedWeight += outcome.weight;
        }
    }
    return selected.length >= 2 && selected.length < value.outcomes.length
        && sum === value.totalWeight && selectedWeight === value.event.totalWeight
        && selected.length === expected.length && selected.every((n, i) => n === expected[i])
        && (value.distribution === 'uniform' ? value.totalWeight === value.outcomes.length
            : value.totalWeight === 100 && uneven);
}
