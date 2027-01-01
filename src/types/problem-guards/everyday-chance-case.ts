import {everydayChanceApparatus, type EverydayChanceCaseProblem} from '../everyday-chance-case.ts';
import {isDenseArray, isRecord, isTrimmedNonemptyString} from './values.ts';

export function isEverydayChanceCaseProblem(value: unknown): value is EverydayChanceCaseProblem {
    if (!isRecord(value) || value.kind !== 'everyday-chance-case'
        || value.apparatus !== undefined && !everydayChanceApparatus.some(apparatus => apparatus === value.apparatus)
        || !isTrimmedNonemptyString(value.context) || !isTrimmedNonemptyString(value.trial)
        || !isDenseArray(value.outcomes) || value.outcomes.length < 2
        || !isRecord(value.event) || !isTrimmedNonemptyString(value.event.name)
        || !isDenseArray(value.event.outcomeIds) || value.event.outcomeIds.length < 1
        || value.event.outcomeIds.length >= value.outcomes.length
        || !isRecord(value.report) || !isTrimmedNonemptyString(value.report.source)
        || !isTrimmedNonemptyString(value.report.subject) || !isTrimmedNonemptyString(value.report.interval)
        || typeof value.report.percent !== 'number' || !Number.isSafeInteger(value.report.percent)
        || value.report.percent <= 0 || value.report.percent >= 100) return false;
    const ids = new Set<string>(), labels = new Set<string>();
    for (const outcome of value.outcomes) {
        if (!isRecord(outcome) || !isTrimmedNonemptyString(outcome.id) || !isTrimmedNonemptyString(outcome.label)
            || ids.has(outcome.id) || labels.has(outcome.label)) return false;
        ids.add(outcome.id);
        labels.add(outcome.label);
    }
    const selected = value.event.outcomeIds;
    return new Set(selected).size === selected.length && selected.every(id => typeof id === 'string' && ids.has(id));
}
