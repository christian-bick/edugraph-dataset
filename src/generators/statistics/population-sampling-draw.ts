import {GeneratorValidationError} from '../../lib/errors.ts';
import {random} from '../../lib/random.ts';
import {estimateSpread, modelSupportProbability, populationSampleSize, repeatedSampleCount, replayModelEstimates, replayRosterDraws,
    replayRosterEstimates, rosterSize, sampleStatistic, supportingDigits} from '../../types/problem-guards/population-sampling.ts';
import type {PopulationSamplingFrameProblem, PopulationSamplingProblem, PopulationSamplingProfile, RepeatedSamplingEstimateProblem,
    SampleParameterEstimateProblem, SamplePopulationObservationProblem, SamplingClub, SamplingMember, SamplingObservation,
    SamplingStatistic, SimpleRandomRosterProblem} from '../../types/problems.ts';
import type {ProblemStub} from '../../types/ml-engine.ts';

const clubs = ['reading-club', 'art-club', 'puzzle-club'] as const satisfies readonly SamplingClub[];
const minuteFrames = [
    [10, 14, 12, 16, 20, 18, 24, 22], [8, 15, 20, 10, 15, 17, 21, 12],
    [9, 10, 11, 12, 14, 16, 18, 20], [12, 14, 14, 16, 20, 22, 24, 24]
] as const;
const supportFrames = [
    [false, false, true, false, true, true, true, false], [true, false, false, true, true, true, true, false],
    [true, false, true, false, false, true, false, true], [false, true, true, false, true, true, false, true]
] as const;
const statistics = ['mean', 'proportion'] as const satisfies readonly SamplingStatistic['kind'][];
const pick = <T>(options: readonly T[]): T => options[Math.floor(random() * options.length)]!;

/** Rejection at the uint32 boundary keeps all ten digit residues equally likely. */
function randomDigit(): number {
    let word: number;
    do { word = Math.floor(random() * 2 ** 32); } while (word >= 4_294_967_290);
    return word % 10;
}

function rosterTape(count: number): number[] {
    const tape: number[] = [];
    for (let sample = 0; sample < count; sample++) {
        const accepted = new Set<number>();
        while (accepted.size < populationSampleSize) {
            const digit = randomDigit();
            tape.push(digit);
            if (digit < rosterSize) accepted.add(digit);
        }
    }
    return tape;
}

export function drawPopulationSample(profile: 'explain'): ProblemStub<SamplePopulationObservationProblem>;
export function drawPopulationSample(profile: 'compare'): ProblemStub<PopulationSamplingFrameProblem>;
export function drawPopulationSample(profile: 'random'): ProblemStub<SimpleRandomRosterProblem>;
export function drawPopulationSample(profile: 'infer'): ProblemStub<SampleParameterEstimateProblem>;
export function drawPopulationSample(profile: 'repeated-roster' | 'repeated-model'): ProblemStub<RepeatedSamplingEstimateProblem>;
export function drawPopulationSample(profile: PopulationSamplingProfile): ProblemStub<PopulationSamplingProblem>;
export function drawPopulationSample(profile: PopulationSamplingProfile): ProblemStub<PopulationSamplingProblem> {
    const base = {kind: 'population-samples', club: pick(clubs), size: populationSampleSize} as const;
    if (profile === 'repeated-model') {
        const tape = Array.from({length: populationSampleSize * repeatedSampleCount}, randomDigit);
        const samples = replayModelEstimates(tape);
        return {data: {...base, profile, tape, supportingDigits, probability: modelSupportProbability, samples,
            spread: estimateSpread(samples.map(sample => sample.estimate))}};
    }

    const rotation = Math.floor(random() * rosterSize);
    const roster: SamplingMember[] = Array.from({length: rosterSize}, (_, id) => ({
        id, group: (id + rotation) % rosterSize < populationSampleSize ? 'early-bus' : 'later-transport'
    }));
    const withRoster = {...base, roster};
    const ids = roster.map(member => member.id);
    if (profile === 'compare') return {data: {...withRoster, profile, fullFrame: ids,
        restrictedFrame: roster.filter(member => member.group === 'later-transport').map(member => member.id)}};
    if (profile === 'random') return {data: {...withRoster, profile,
        possibleDraw: roster.filter(member => member.group === 'early-bus').map(member => member.id)}};

    const minutes = pick(minuteFrames), supports = pick(supportFrames);
    const records: SamplingObservation[] = ids.map(id => ({id, minutes: minutes[(id + rotation) % rosterSize]!,
        supports: supports[(id + rotation) % rosterSize]!}));
    if (profile === 'repeated-roster') {
        const tape = rosterTape(repeatedSampleCount);
        const samples = replayRosterEstimates(tape, records);
        return {data: {...withRoster, profile, tape, observations: records, samples, reference: sampleStatistic('mean', records),
            spread: estimateSpread(samples.map(sample => sample.estimate))}};
    }
    if (profile === 'explain' || profile === 'infer') {
        const tape = rosterTape(1), draw = replayRosterDraws(tape).draws[0]!;
        const observations = draw.accepted.map(id => records[id]!);
        return profile === 'explain' ? {data: {...withRoster, profile, observations, finding: sampleStatistic('proportion', observations)}}
            : {data: {...withRoster, profile, tape, draw, observations, estimate: sampleStatistic(pick(statistics), observations)}};
    }
    throw new GeneratorValidationError('population-samples', 'Choose one of the approved population sampling tasks.');
}
