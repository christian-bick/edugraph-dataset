import type {ContextualMeasurementSourceProblem} from '../contextual-measurement-source-problems.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const positive = (value: unknown): value is number => isSafeInteger(value) && value > 0;
type Panel = Extract<ContextualMeasurementSourceProblem, {measure: 'length'}>['objects'][number];
type EquipmentCase = Extract<ContextualMeasurementSourceProblem, {measure: 'mass'}>['objects'][number];

const isPanel = (value: unknown): value is Panel =>
    isRecord(value) && positive(value.lengthHundredths) && positive(value.widthHundredths) && value.widthHundredths < value.lengthHundredths;

const isCase = (value: unknown): value is EquipmentCase =>
    isRecord(value) && positive(value.loadedHundredths) && positive(value.emptyHundredths) && value.emptyHundredths < value.loadedHundredths;

function comparisonsAgree(method: Record<string, unknown>, outcome: Record<string, unknown>, first: number, second: number): boolean {
    const {maximumHundredths, incrementHundredths, requiredMaximumHundredths, requiredIncrementHundredths} = method;
    const {totalHundredths, limitHundredths, withinLimit, proposedWithinLimit} = outcome;
    return positive(maximumHundredths) && positive(incrementHundredths) && positive(requiredIncrementHundredths)
        && requiredMaximumHundredths === Math.max(first, second)
        && method.rangeFits === (maximumHundredths >= requiredMaximumHundredths)
        && method.resolutionFits === (incrementHundredths <= requiredIncrementHundredths)
        && positive(totalHundredths) && positive(limitHundredths)
        && BigInt(totalHundredths) === BigInt(first) + BigInt(second)
        && withinLimit === (totalHundredths <= limitHundredths)
        && typeof proposedWithinLimit === 'boolean';
}

export function isContextualMeasurementSourceProblem(value: unknown): value is ContextualMeasurementSourceProblem {
    if (!isRecord(value) || value.kind !== 'contextual-measurement-source' || !isRecord(value.method) || !isRecord(value.outcome)
        || !isDenseArray(value.objects) || value.objects.length !== 2) return false;
    const {measure, unit, method, outcome, objects: [first, second]} = value;
    if (measure === 'length') {
        return unit === 'm' && (method.setup === 'zero-aligned' || method.setup === 'offset-end-reading') && isPanel(first)
            && isPanel(second) && comparisonsAgree(method, outcome, first.lengthHundredths, second.lengthHundredths);
    }
    return measure === 'mass' && unit === 'kg' && (method.setup === 'fully-supported' || method.setup === 'partly-supported') && isCase(first)
        && isCase(second) && comparisonsAgree(method, outcome, first.loadedHundredths, second.loadedHundredths);
}
