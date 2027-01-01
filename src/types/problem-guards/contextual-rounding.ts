import type {ArithmeticOperation, ContextualEstimateOption, ContextualRoundingEstimateProblem, ContextualRoundingProblem} from '../problems.ts';
import {arithmeticTraceResult} from './arithmetic-error-trace.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const isPositiveInteger = (value: unknown): value is number => isSafeInteger(value) && value > 0;
const isPair = (value: unknown): value is [unknown, unknown] => isDenseArray(value) && value.length === 2;
const steps = new Set([1, 10, 100, 1_000, 10_000, 100_000, 1_000_000]);
const scales = new Set([1, 10, 100, 1_000]);
const operations = new Set<unknown>(['addition', 'subtraction', 'multiplication', 'division']);
const isOperation = (value: unknown): value is ArithmeticOperation => operations.has(value);

export function roundContextualQuantity(value: number, place: number): number {
    const lower = Math.floor(value / place) * place;
    return value - lower < place / 2 ? lower : lower + place;
}

export function contextualRoundingOptions({quantity, tolerance, places}: ContextualRoundingProblem) {
    return places.map(place => {
        const roundedQuantity = roundContextualQuantity(quantity, place);
        const error = Math.abs(quantity - roundedQuantity);
        return {place, roundedQuantity, error, adequate: error <= tolerance};
    });
}

type ContextualEstimatePremise = Omit<ContextualRoundingEstimateProblem, 'evidence'>;

export function contextualEstimateOptions({operands: [left, right], tolerance, places}: Pick<ContextualEstimatePremise, 'operands' | 'tolerance' | 'places'>):
    readonly ContextualEstimateOption[] {
    return places.map(place => {
        const roundedOperands = [roundContextualQuantity(left, place), roundContextualQuantity(right, place)] as const;
        const errors = [Math.abs(left - roundedOperands[0]), Math.abs(right - roundedOperands[1])] as const;
        return {place, roundedOperands, errors, adequate: errors.every(error => error <= tolerance)};
    });
}

export function contextualEstimateEvidence(data: ContextualEstimatePremise): ContextualRoundingEstimateProblem['evidence'] | undefined {
    const options = contextualEstimateOptions(data);
    const option = options.findLast(({adequate}) => adequate);
    if (!option) return undefined;
    const estimate = arithmeticTraceResult(data.operation, option.roundedOperands);
    return {options, coarsest: {place: option.place, estimate, meetsThreshold: estimate >= data.threshold}};
}

export function isContextualRoundingProblem(value: unknown): value is ContextualRoundingProblem {
    if (!isRecord(value) || value.kind !== 'contextual-rounding' || !isPositiveInteger(value.quantity)
        || !isPositiveInteger(value.tolerance) || !isPositiveInteger(value.unitsPerWhole) || !scales.has(value.unitsPerWhole)
        || !isPair(value.places)) return false;

    const [fine, coarse] = value.places;
    if (!isPositiveInteger(fine) || !isPositiveInteger(coarse) || !steps.has(fine) || !steps.has(coarse) || fine >= coarse) return false;
    const data = value as ContextualRoundingProblem;
    const options = contextualRoundingOptions(data);
    return options.every(({roundedQuantity}) => isSafeInteger(roundedQuantity))
        && options.some(({adequate}) => adequate);
}

export function isContextualRoundingEstimateProblem(value: unknown): value is ContextualRoundingEstimateProblem {
    if (!isRecord(value) || value.kind !== 'contextual-rounding-estimate' || !isOperation(value.operation)
        || !isPair(value.operands) || !value.operands.every(isPositiveInteger) || !isPositiveInteger(value.tolerance)
        || !isPositiveInteger(value.threshold) || !isPair(value.places) || value.places[0] !== 10 || value.places[1] !== 100
        || !isRecord(value.evidence) || !isPair(value.evidence.options) || !isRecord(value.evidence.coarsest)) return false;

    const data = value as ContextualEstimatePremise;
    const exact = arithmeticTraceResult(data.operation, data.operands);
    if (!isPositiveInteger(exact)) return false;
    const expected = contextualEstimateEvidence(data);
    if (!expected || !expected.options.every(option => option.roundedOperands.every(isPositiveInteger))) return false;

    const {options, coarsest} = value.evidence;
    if (coarsest.place !== expected.coarsest.place || coarsest.estimate !== expected.coarsest.estimate
        || coarsest.meetsThreshold !== expected.coarsest.meetsThreshold
        || !options.every((option, index) => matchesEstimateOption(option, expected.options[index]!))) return false;

    return expected.options.filter(({adequate}) => adequate).every(({roundedOperands}) => {
        const estimate = arithmeticTraceResult(data.operation, roundedOperands);
        return isPositiveInteger(estimate) && (estimate >= data.threshold) === (exact >= data.threshold);
    });
}

function matchesEstimateOption(option: unknown, expected: ContextualEstimateOption): boolean {
    return isRecord(option) && option.place === expected.place && option.adequate === expected.adequate
        && isPair(option.roundedOperands) && option.roundedOperands.every((value, index) => value === expected.roundedOperands[index])
        && isPair(option.errors) && option.errors.every((value, index) => Object.is(value, expected.errors[index]));
}
