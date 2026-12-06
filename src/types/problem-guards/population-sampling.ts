import type {AlgebraicScalar, PopulationSamplingProblem, SamplingDigitRejection, SamplingEstimateSpread, SamplingMember,
    SamplingModelEstimate, SamplingObservation, SamplingRosterDraw, SamplingRosterEstimate, SamplingStatistic} from '../problems.ts';
import {affineScalar, compareAffineScalars, equalAffineScalars, subtractAffineScalars} from './algebra-affine.ts';
import {sameStatementEvidence} from './algebra-statement.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

export const rosterSize = 8, populationSampleSize = 4, repeatedSampleCount = 3;
export const supportingDigits = [0, 1, 2, 3] as const;
export const modelSupportProbability = {numerator: 2, denominator: 5};
const inFrame = (id: number): boolean => id >= 0 && id < rosterSize;
const isDigit = (value: unknown): value is number => isSafeInteger(value) && value >= 0 && value <= 9;
const fraction = (numerator: number, denominator: number): AlgebraicScalar => affineScalar(BigInt(numerator), BigInt(denominator));

export function sampleStatistic(kind: SamplingStatistic['kind'], observations: readonly SamplingObservation[]): SamplingStatistic {
    const total = observations.reduce((sum, row) => sum + (kind === 'mean' ? row.minutes : Number(row.supports)), 0);
    return {kind, total, count: observations.length, value: fraction(total, observations.length)};
}

export function estimateSpread(estimates: readonly SamplingStatistic[]): SamplingEstimateSpread {
    const ordered = estimates.map(estimate => estimate.value).sort(compareAffineScalars);
    const minimum = ordered[0]!, maximum = ordered[ordered.length - 1]!;
    return {minimum, maximum, range: subtractAffineScalars(maximum, minimum)};
}

/** Rejected digits belong to the same draw span; accepted IDs become eligible again for the next sample. */
export function replayRosterDraws(tape: readonly number[]): {draws: SamplingRosterDraw[]; consumed: number} {
    const draws: SamplingRosterDraw[] = [];
    let start = 0, accepted: number[] = [], rejected: SamplingDigitRejection[] = [];
    for (const [position, digit] of tape.entries()) {
        if (!inFrame(digit)) rejected.push({position, reason: 'outside-frame'});
        else if (accepted.includes(digit)) rejected.push({position, reason: 'duplicate'});
        else accepted.push(digit);

        if (accepted.length === populationSampleSize) {
            const end = position + 1;
            draws.push({start, end, accepted, rejected});
            start = end;
            accepted = [];
            rejected = [];
        }
    }
    return {draws, consumed: start};
}

export function replayRosterEstimates(tape: readonly number[], records: readonly SamplingObservation[]): SamplingRosterEstimate[] {
    const lookup = new Map(records.map(row => [row.id, row]));
    return replayRosterDraws(tape).draws.map(draw => ({
        draw, estimate: sampleStatistic('mean', draw.accepted.map(id => lookup.get(id)!))
    }));
}

export function replayModelEstimates(tape: readonly number[]): SamplingModelEstimate[] {
    return Array.from({length: tape.length / populationSampleSize}, (_, index) => {
        const start = index * populationSampleSize, end = start + populationSampleSize;
        const responses = tape.slice(start, end).map(digit => digit < supportingDigits.length);
        const total = responses.filter(Boolean).length;
        return {start, end, responses, estimate: {kind: 'proportion', count: populationSampleSize, total,
            value: fraction(total, populationSampleSize)}};
    });
}

function isRoster(value: unknown): value is readonly SamplingMember[] {
    return isDenseArray(value) && value.length === rosterSize && value.every((member): member is SamplingMember => isRecord(member) && isDigit(member.id)
        && inFrame(member.id) && (member.group === 'early-bus' || member.group === 'later-transport'))
        && new Set(value.map(member => member.id)).size === rosterSize
        && value.filter(member => member.group === 'early-bus').length === populationSampleSize;
}

function observationsMatch(value: unknown, ids: readonly number[]): value is readonly SamplingObservation[] {
    return isDenseArray(value) && value.length === ids.length && value.every((row, index) => isRecord(row) && row.id === ids[index]
        && isSafeInteger(row.minutes) && row.minutes > 0 && row.minutes <= 60 && typeof row.supports === 'boolean');
}

function sampleIds(value: unknown): number[] | undefined {
    if (!isDenseArray(value) || value.length !== populationSampleSize
        || !value.every((row): row is {id: number} => isRecord(row) && isDigit(row.id))) return undefined;
    const ids = value.map(row => row.id);
    return ids.every(inFrame) && new Set(ids).size === populationSampleSize ? ids : undefined;
}

function isTape(value: unknown): value is readonly number[] {
    return isDenseArray(value) && value.length > 0 && value.every(isDigit);
}

/** Validate membership, frame coverage, the replayed draws and every computed statistic. */
export function isPopulationSamplingProblem(value: unknown): value is PopulationSamplingProblem {
    if (!isRecord(value) || value.kind !== 'population-samples' || value.size !== populationSampleSize
        || (value.club !== 'reading-club' && value.club !== 'art-club' && value.club !== 'puzzle-club')) return false;
    if (value.profile === 'repeated-model') {
        if (!sameStatementEvidence(supportingDigits, value.supportingDigits) || !isCanonicalSignedRational(value.probability)
            || !equalAffineScalars(value.probability, modelSupportProbability) || !isTape(value.tape)
            || value.tape.length !== populationSampleSize * repeatedSampleCount) return false;
        const samples = replayModelEstimates(value.tape);
        return sameStatementEvidence(samples, value.samples)
            && sameStatementEvidence(estimateSpread(samples.map(sample => sample.estimate)), value.spread);
    }
    if (!isRoster(value.roster)) return false;
    const {roster} = value;
    const ids = roster.map(member => member.id);
    if (value.profile === 'compare') return sameStatementEvidence(ids, value.fullFrame)
        && sameStatementEvidence(roster.filter(member => member.group === 'later-transport').map(member => member.id), value.restrictedFrame);
    if (value.profile === 'random') return isDenseArray(value.possibleDraw) && value.possibleDraw.length === populationSampleSize
        && new Set(value.possibleDraw).size === populationSampleSize
        && value.possibleDraw.every(id => roster.some(member => member.id === id && member.group === 'early-bus'));
    if (value.profile === 'explain') {
        const observed = sampleIds(value.observations);
        return !!observed && observationsMatch(value.observations, observed)
            && sameStatementEvidence(sampleStatistic('proportion', value.observations), value.finding);
    }
    if (!isTape(value.tape)) return false;
    const replay = replayRosterDraws(value.tape);
    if (replay.consumed !== value.tape.length) return false;
    if (value.profile === 'infer') {
        const [draw] = replay.draws;
        if (replay.draws.length !== 1 || !draw || !sameStatementEvidence(draw, value.draw)
            || !observationsMatch(value.observations, draw.accepted) || !isRecord(value.estimate)
            || (value.estimate.kind !== 'mean' && value.estimate.kind !== 'proportion')) return false;
        return sameStatementEvidence(sampleStatistic(value.estimate.kind, value.observations), value.estimate);
    }
    if (value.profile !== 'repeated-roster' || replay.draws.length !== repeatedSampleCount || !observationsMatch(value.observations, ids)) return false;
    const samples = replayRosterEstimates(value.tape, value.observations);
    return sameStatementEvidence(samples, value.samples) && sameStatementEvidence(sampleStatistic('mean', value.observations), value.reference)
        && sameStatementEvidence(estimateSpread(samples.map(sample => sample.estimate)), value.spread);
}
