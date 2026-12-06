import {describe, expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {estimateSpread, isPopulationSamplingProblem, replayModelEstimates, replayRosterDraws, replayRosterEstimates} from '../../../types/problem-guards/population-sampling.ts';
import type {PopulationSamplingProblem, PopulationSamplingProfile} from '../../../types/problems.ts';
import {drawPopulationSample} from '../population-sampling-draw.ts';
import {PopulationSamplesGenerator} from './generator.ts';

const generator = new PopulationSamplesGenerator();
function fixture<Profile extends PopulationSamplingProfile>(profile: Profile, seed: string | number = 'sample-proof') {
    setSeed(seed);
    return drawPopulationSample(profile).data as Extract<PopulationSamplingProblem, {profile: Profile}>;
}

describe('population sampling', () => {
    it.each(['explain', 'compare', 'random', 'infer', 'repeated-roster', 'repeated-model'] as const)('generates exact valid evidence for %s', profile => {
        const clubs = new Set<string>();
        for (let seed = 0; seed < 100; seed++) {
            const data = fixture(profile, seed);
            expect(data.profile).toBe(profile);
            expect(isPopulationSamplingProblem(data)).toBe(true);
            clubs.add(data.club);
        }
        expect(clubs.size).toBe(3);
        expect(fixture(profile, 'repeat')).toEqual(fixture(profile, 'repeat'));
    });

    it('replays rejected IDs and makes IDs eligible again only when a new sample starts', () => {
        const tape = [9, 0, 0, 1, 2, 3, 0, 1, 2, 3, 4, 5, 6, 7];
        expect(replayRosterDraws(tape)).toEqual({consumed: tape.length, draws: [
            {start: 0, end: 6, accepted: [0, 1, 2, 3], rejected: [{position: 0, reason: 'outside-frame'}, {position: 2, reason: 'duplicate'}]},
            {start: 6, end: 10, accepted: [0, 1, 2, 3], rejected: []},
            {start: 10, end: 14, accepted: [4, 5, 6, 7], rejected: []}
        ]});
        const data = fixture('repeated-roster');
        const samples = replayRosterEstimates(tape, data.observations);
        expect(samples[0]?.estimate).toEqual(samples[1]?.estimate);
        expect(isPopulationSamplingProblem({...data, tape, samples, spread: estimateSpread(samples.map(sample => sample.estimate))})).toBe(true);
        expect(isPopulationSamplingProblem({...data, tape: [...data.tape, 9]})).toBe(false);
    });

    it('accepts equal estimates and zero empirical range without replacing the digit stream', () => {
        const data = fixture('repeated-model');
        const tape = [0, 1, 4, 9, 0, 1, 4, 9, 0, 1, 4, 9];
        const samples = replayModelEstimates(tape);
        const spread = estimateSpread(samples.map(sample => sample.estimate));
        expect(spread).toMatchObject({minimum: {numerator: 1, denominator: 2},
            maximum: {numerator: 1, denominator: 2}, range: {numerator: 0, denominator: 1}});
        expect(samples[0]?.responses).toEqual([true, true, false, false]);
        expect(isPopulationSamplingProblem({...data, tape, samples, spread})).toBe(true);
        expect(isPopulationSamplingProblem({...data, tape, samples, spread, supportingDigits: [0, 1, 2, 4]})).toBe(false);
    });

    it('detects changed parent membership, sampled IDs, estimate totals, and model claims', () => {
        const explain = fixture('explain');
        const compare = fixture('compare');
        const random = fixture('random');
        const infer = fixture('infer');
        const model = fixture('repeated-model');
        expect(isPopulationSamplingProblem(null)).toBe(false);
        expect(isPopulationSamplingProblem({...explain, kind: 'different'})).toBe(false);
        expect(isPopulationSamplingProblem({...explain, roster: explain.roster.slice(1)})).toBe(false);
        expect(isPopulationSamplingProblem({...explain, observations: explain.observations.map(row => ({...row, id: 8}))})).toBe(false);
        expect(isPopulationSamplingProblem({...compare, restrictedFrame: compare.fullFrame})).toBe(false);
        expect(isPopulationSamplingProblem({...random, possibleDraw: random.possibleDraw.map(() => random.possibleDraw[0])})).toBe(false);
        expect(isPopulationSamplingProblem({...infer, draw: {...infer.draw, end: 4 + infer.draw.end}})).toBe(false);
        expect(isPopulationSamplingProblem({...infer, observations: [...infer.observations].reverse()})).toBe(false);
        expect(isPopulationSamplingProblem({...infer, estimate: {...infer.estimate, total: infer.estimate.total + 1}})).toBe(false);
        expect(isPopulationSamplingProblem({...model, probability: {numerator: 1, denominator: 2}})).toBe(false);
    });

    it('draws both kinds of unknown population characteristic', () => {
        const kinds = new Set(Array.from({length: 100}, (_, seed) => fixture('infer', seed).estimate.kind));
        expect(kinds).toEqual(new Set(['mean', 'proportion']));
    });

    it('rejects missing and unsupported profiles', () => {
        expect(() => generator.generate({})).toThrow(GeneratorValidationError);
        expect(() => generator.generate({profile: 'stratified'} as never)).toThrow(GeneratorValidationError);
    });
});
