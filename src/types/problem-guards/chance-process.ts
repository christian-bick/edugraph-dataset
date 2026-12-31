import type {ChanceEventAssignment, ChanceEventSelection, ChanceFrequencyLog, ChanceLikelihood, ChanceLikelihoodVocabularyProblem,
    ChanceNumberCube, ChanceProcessProblem, ChanceSpinner, ChanceVocabularyEvents, SignedRational, UniformChanceRule} from '../problems.ts';
import {compareSignedRationals, isCanonicalSignedRational, rationalDivisor} from './signed-rational.ts';
import {isDenseArray, isRecord, isSafeInteger, isTrimmedNonemptyString} from './values.ts';

const zero = {numerator: 0, denominator: 1};
const one = {numerator: 1, denominator: 1};
const isProbability = (value: unknown): value is SignedRational => isCanonicalSignedRational(value)
    && value.numerator >= 0 && value.numerator <= value.denominator;

function exactSum(values: readonly SignedRational[], expected: SignedRational): boolean {
    let numerator = 0n, denominator = 1n;
    for (const value of values) {
        const nextNumerator = numerator * BigInt(value.denominator) + BigInt(value.numerator) * denominator;
        const nextDenominator = denominator * BigInt(value.denominator);
        if (nextNumerator > nextDenominator) return false;
        const divisor = rationalDivisor(nextNumerator, nextDenominator);
        numerator = nextNumerator / divisor;
        denominator = nextDenominator / divisor;
    }
    return numerator * BigInt(expected.denominator) === BigInt(expected.numerator) * denominator;
}

function isOutcome(value: unknown): value is ChanceSpinner['outcomes'][number] {
    return isRecord(value) && isTrimmedNonemptyString(value.id) && isTrimmedNonemptyString(value.label)
        && isProbability(value.probability) && value.probability.numerator > 0;
}

function isSpinner(value: unknown): value is ChanceSpinner {
    if (!isRecord(value) || value.kind !== 'spinner' || !isDenseArray(value.outcomes) || value.outcomes.length < 2
        || !value.outcomes.every(isOutcome)) return false;
    const {outcomes} = value;
    return new Set(outcomes.map(outcome => outcome.id)).size === outcomes.length
        && new Set(outcomes.map(outcome => outcome.label)).size === outcomes.length
        && exactSum(outcomes.map(outcome => outcome.probability), one);
}

function isChanceAssignment(value: unknown, spinner: ChanceSpinner): value is ChanceEventAssignment {
    const probability = isRecord(value) ? value.probability : undefined;
    return isSelection(value, spinner.outcomes.length) && isProbability(probability)
        && exactSum(value.outcomeIndices.map(index => spinner.outcomes[index]!.probability), probability);
}

function isSelection(value: unknown, outcomeCount: number): value is ChanceEventSelection {
    if (!isRecord(value) || !isTrimmedNonemptyString(value.id) || !isTrimmedNonemptyString(value.label)
        || !isDenseArray(value.outcomeIndices) || !value.outcomeIndices.every(isSafeInteger)) return false;
    const indices = value.outcomeIndices;
    return indices.every((index, position) => index >= 0 && index < outcomeCount && (position === 0 || index > indices[position - 1]!));
}

export const uniformCubeDigitMap = [0, 1, 2, 3, 4, 5, null, null, null, null] as const;
export const modelAgreementRunSize = 40;
export const modelDiscrepancyRunSize = 45;
const cubeOutcomes = [1, 2, 3, 4, 5, 6] as const;
const sameSequence = (value: unknown, expected: readonly unknown[]): boolean => isDenseArray(value)
    && value.length === expected.length && expected.every((item, index) => item === value[index]);
const isDigit = (value: unknown): value is number => isSafeInteger(value) && value >= 0 && value <= 9;

function isNumberCube(value: unknown): value is ChanceNumberCube {
    return isRecord(value) && value.kind === 'number-cube' && sameSequence(value.outcomes, cubeOutcomes);
}

function exactFrequency(value: unknown, hits: number, total: number): boolean {
    return isProbability(value) && BigInt(value.numerator) * BigInt(total) === BigInt(value.denominator) * BigInt(hits);
}

function isFrequencyLog(value: unknown, event: ChanceEventSelection, outcomeCount: number): value is ChanceFrequencyLog {
    if (!isRecord(value) || !isDenseArray(value.outcomeIndices) || !value.outcomeIndices.every(isSafeInteger)
        || value.outcomeIndices.some(index => index < 0 || index >= outcomeCount) || !isDenseArray(value.batches)
        || value.batches.length < 2) return false;
    const {outcomeIndices, batches} = value;
    const counts = Array<number>(outcomeCount).fill(0);
    let start = 0, hits = 0;
    for (const batch of batches) {
        if (!isRecord(batch) || !isSafeInteger(batch.end) || batch.end <= start || batch.end > outcomeIndices.length) return false;
        for (const index of outcomeIndices.slice(start, batch.end)) {
            counts[index] = counts[index]! + 1;
            if (event.outcomeIndices.includes(index)) hits++;
        }
        if (batch.hits !== hits || !exactFrequency(batch.estimate, hits, batch.end)) return false;
        start = batch.end;
    }
    return start === outcomeIndices.length && sameSequence(value.counts, counts);
}

function validSimulatedEstimate(value: Record<string, unknown>, cube: ChanceNumberCube): boolean {
    const {assignment, simulation, log} = value;
    const probability = isRecord(assignment) ? assignment.probability : undefined;
    if (!isSelection(assignment, cube.outcomes.length)
        || !exactFrequency(probability, assignment.outcomeIndices.length, cube.outcomes.length)
        || !isRecord(simulation) || !sameSequence(simulation.outcomeIndexByDigit, uniformCubeDigitMap)
        || !isDenseArray(simulation.digits) || !simulation.digits.every(isDigit)
        || !isFrequencyLog(log, assignment, cube.outcomes.length)) return false;
    const generated = simulation.digits.flatMap(digit => digit < cube.outcomes.length ? [digit] : []);
    return sameSequence(log.outcomeIndices, generated);
}

function sameOutcomes(first: ChanceSpinner, second: ChanceSpinner): boolean {
    return first.outcomes.length === second.outcomes.length && first.outcomes.every(({id, label}, index) =>
        second.outcomes[index]!.id === id && second.outcomes[index]!.label === label);
}

function validDiscrepancy(value: unknown, experiment: ChanceSpinner, assignment: ChanceEventAssignment): boolean {
    if (!isRecord(value) || !isSpinner(value.experiment) || !sameOutcomes(experiment, value.experiment)
        || !isFrequencyLog(value.validation, assignment, experiment.outcomes.length)) return false;
    const replacement = value.experiment;
    const last = value.validation.batches.at(-1)!;
    return last.end === modelDiscrepancyRunSize && last.hits >= 14 && compareSignedRationals(assignment.probability, {numerator: 3, denominator: 20}) <= 0
        && compareSignedRationals(replacement.outcomes[0]!.probability, assignment.probability) > 0;
}

function visibleAgreement(log: ChanceFrequencyLog, experiment: ChanceSpinner, sameModel: boolean): boolean {
    const last = log.batches.at(-1)!;
    // Historical shifted-spinner records contain 45 spins. New agreement records always contain 40.
    if (!sameModel) return (last.end === modelAgreementRunSize || last.end === 45) && last.hits >= 14;
    return last.end === modelAgreementRunSize && experiment.outcomes.every(({probability}, index) => {
        const denominator = BigInt(probability.denominator);
        const difference = BigInt(log.counts[index]!) * denominator - BigInt(last.end) * BigInt(probability.numerator);
        return difference >= -3n * denominator && difference <= 3n * denominator;
    });
}

function validModelAndFrequencies(value: Record<string, unknown>, experiment: ChanceSpinner): boolean {
    const {assignment, calibration, estimatedOutcomeProbabilities, validation, validationExperiment, validationCondition, discrepancy, prediction} = value;
    const count = experiment.outcomes.length;
    if (!isChanceAssignment(assignment, experiment) || !sameSequence(assignment.outcomeIndices, [0]) || !isFrequencyLog(calibration, assignment, count)
        || !isFrequencyLog(validation, assignment, count) || !isSpinner(validationExperiment) || validationExperiment.outcomes.length !== count
        || !isDenseArray(estimatedOutcomeProbabilities) || estimatedOutcomeProbabilities.length !== count
        || !estimatedOutcomeProbabilities.every((mass, index) => exactFrequency(mass, calibration.counts[index]!, calibration.outcomeIndices.length))
        || !isRecord(prediction) || !isSafeInteger(prediction.trialCount) || prediction.trialCount <= 0
        || !isCanonicalSignedRational(prediction.expectedHits)) return false;
    if (!sameOutcomes(experiment, validationExperiment) || !validDiscrepancy(discrepancy, experiment, assignment)) return false;
    const sameModel = experiment.outcomes.every(({probability}, index) =>
        compareSignedRationals(probability, validationExperiment.outcomes[index]!.probability) === 0);
    return validationCondition === (sameModel ? 'same-spinner' : 'shifted-weights') && visibleAgreement(validation, experiment, sameModel)
        && (sameModel || compareSignedRationals(validationExperiment.outcomes[0]!.probability, assignment.probability) > 0)
        && BigInt(prediction.expectedHits.numerator) * BigInt(assignment.probability.denominator)
        === BigInt(prediction.expectedHits.denominator) * BigInt(prediction.trialCount) * BigInt(assignment.probability.numerator);
}

export function qualifyingUniformIndices(size: number, rule: UniformChanceRule): number[] {
    return Array.from({length: size}, (_, index) => index).filter(index => {
        const label = index + 1;
        return rule.kind === 'below' ? label < rule.threshold : label % 2 === (rule.kind === 'even' ? 0 : 1);
    });
}

function isUniformRule(value: unknown, size: number): value is UniformChanceRule {
    return isRecord(value) && (value.kind === 'even' || value.kind === 'odd'
        || value.kind === 'below' && isSafeInteger(value.threshold) && value.threshold >= 3 && value.threshold <= size);
}

function validUniform(value: Record<string, unknown>, experiment: ChanceSpinner): boolean {
    const total = experiment.outcomes.length;
    if (!experiment.outcomes.every(outcome => exactFrequency(outcome.probability, 1, total))) return false;
    if (value.profile === 'construct-uniform-model') return exactFrequency(value.uniformMass, 1, total) && exactFrequency(value.totalProbability, 1, 1);
    const {rule, assignment, countLaw} = value;
    if (!isUniformRule(rule, total) || !isChanceAssignment(assignment, experiment) || !isRecord(countLaw)
        || !experiment.outcomes.every(({label}, index) => label === String(index + 1))) return false;
    const qualifying = qualifyingUniformIndices(total, rule);
    return qualifying.length >= 2 && qualifying.length < total && sameSequence(assignment.outcomeIndices, qualifying)
        && countLaw.totalCount === total && countLaw.favorableCount === qualifying.length;
}

/** These selected examples illustrate proximity without defining general likelihood cutoffs. */
export function authoredChanceLikelihood(probability: SignedRational): ChanceLikelihood | undefined {
    if (compareSignedRationals(probability, zero) === 0) return 'impossible';
    if (compareSignedRationals(probability, one) === 0) return 'certain';
    const twentieths = 20n * BigInt(probability.numerator);
    const denominator = BigInt(probability.denominator);
    if (twentieths % denominator !== 0n) return;
    const units = twentieths / denominator;
    if ([1n, 2n, 3n].includes(units)) return 'near-zero';
    if ([9n, 10n, 11n].includes(units)) return 'near-half';
    if ([17n, 18n, 19n].includes(units)) return 'near-one';
}

export function orderedChanceGroups(assignments: readonly ChanceEventAssignment[]): string[][] {
    const sorted = [...assignments].sort((a, b) => compareSignedRationals(a.probability, b.probability));
    const groups: string[][] = [];
    for (const [index, assignment] of sorted.entries()) {
        const previous = sorted[index - 1];
        if (previous && compareSignedRationals(previous.probability, assignment.probability) === 0) groups.at(-1)!.push(assignment.id);
        else groups.push([assignment.id]);
    }
    return groups;
}

export const vocabularyCertainSelection = 'any color shown on the spinner';

function validVocabularyEvents(value: unknown, experiment: ChanceSpinner, assigned: ChanceEventAssignment): value is ChanceVocabularyEvents {
    const {outcomes} = experiment;
    if (outcomes.length !== 4 || !outcomes.every(outcome => exactFrequency(outcome.probability, 1, outcomes.length))
        || !isDenseArray(value) || value.length !== 3 || !value.every(event => isChanceAssignment(event, experiment))) return false;
    const certain = value[0]!, possible = value[1]!, impossible = value[2]!;
    const impossibleColor = /^Land on ([a-z]+)$/.exec(impossible.label)?.[1];
    const possibleColors = possible.outcomeIndices.map(index => outcomes[index]!.label.toLowerCase()).join(' or ');
    return new Set(value.map(event => event.id)).size === value.length
        && certain.outcomeIndices.length === outcomes.length && certain.label === `Land on ${vocabularyCertainSelection}`
        && possible.outcomeIndices.length === 2 && possible.label === `Land on ${possibleColors}`
        && possible.id === assigned.id && possible.label === assigned.label && sameSequence(assigned.outcomeIndices, possible.outcomeIndices)
        && impossible.outcomeIndices.length === 0 && impossibleColor !== undefined
        && outcomes.every(outcome => outcome.label.toLowerCase() !== impossibleColor);
}

/** Verify the exact finite model, the assigned event subset and complete tied order where supplied. */
export function isChanceProcessProblem(value: unknown): value is ChanceProcessProblem {
    if (!isRecord(value) || value.kind !== 'chance-process') return false;
    if (value.profile === 'estimate-observed') {
        return isNumberCube(value.experiment) && isSelection(value.event, value.experiment.outcomes.length)
            && !Object.hasOwn(value.event, 'probability') && isFrequencyLog(value.log, value.event, value.experiment.outcomes.length);
    }
    if (value.profile === 'estimate-simulated') return isNumberCube(value.experiment) && validSimulatedEstimate(value, value.experiment);
    if (!isSpinner(value.experiment)) return false;
    const experiment = value.experiment;
    if (value.profile === 'model-and-frequencies') return validModelAndFrequencies(value, experiment);
    if (value.profile === 'construct-uniform-model' || value.profile === 'uniform-event-probability') return validUniform(value, experiment);
    if (value.profile === 'interpret-likelihood') {
        if (!isChanceAssignment(value.assignment, experiment)) return false;
        const likelihood = authoredChanceLikelihood(value.assignment.probability);
        return likelihood !== undefined && likelihood === value.likelihood
            && (value.vocabularyEvents === undefined || validVocabularyEvents(value.vocabularyEvents, experiment, value.assignment));
    }
    if (value.profile !== 'order-likelihood') return false;
    const {assignments, ascending} = value;
    if (!isDenseArray(assignments) || assignments.length < 3 || !assignments.every(item => isChanceAssignment(item, experiment))
        || new Set(assignments.map(item => item.id)).size !== assignments.length
        || new Set(assignments.map(item => item.label)).size !== assignments.length || !isDenseArray(ascending)) return false;
    const expected = orderedChanceGroups(assignments);
    return expected.length >= 2 && expected.some(group => group.length > 1) && ascending.length === expected.length
        && expected.every((group, index) => {
            const supplied = ascending[index];
            return isDenseArray(supplied) && supplied.length === group.length && group.every(id => supplied.includes(id));
        });
}

/** Narrows the existing interpretation payload to a complete same-spinner event tuple. */
export function isChanceVocabularyProblem(value: unknown): value is ChanceLikelihoodVocabularyProblem {
    return isChanceProcessProblem(value) && value.profile === 'interpret-likelihood' && value.vocabularyEvents !== undefined;
}
