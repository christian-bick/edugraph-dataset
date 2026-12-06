import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isFunctionCorrespondencesProblem} from '../../../types/problem-guards/grade-08-functions-statistics.ts';
import {FunctionCorrespondencesGenerator} from './generator.ts';

it('generates checked mathematical evidence in every profile', () => {
    const generator = new FunctionCorrespondencesGenerator();
    for (const correspondence of ['classify', 'coordinates'] as const) {
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({correspondence});
            expect(isFunctionCorrespondencesProblem(data)).toBe(true);
            expect(data.valid.inputs).toHaveLength(data.valid.pairs.length);
            expect(new Set(data.valid.pairs.map(point => point.y)).size).toBeLessThan(data.valid.inputs.length);
            expect(data.alternatives[0].missingInput).not.toBeNull();
            expect(data.alternatives[1].conflictingInput).not.toBeNull();
            expect(isFunctionCorrespondencesProblem({...data, membership: {present: data.membership.absent, absent: data.membership.present}})).toBe(false);
        }
    }
});

it('rejects missing and unrecognized profiles', () => {
    const generator = new FunctionCorrespondencesGenerator();
    expect(() => generator.generate({})).toThrow('correspondence');
    expect(() => generator.generate({correspondence: 'unsupported'} as never)).toThrow('correspondence');
});
