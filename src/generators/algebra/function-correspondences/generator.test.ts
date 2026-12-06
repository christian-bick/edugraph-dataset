import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isFunctionCorrespondencesProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {FunctionCorrespondencesGenerator} from './generator.ts';

it('generates checked mathematical evidence in every profile', () => {
    const generator = new FunctionCorrespondencesGenerator();
    const patterns = new Set<string>();
    const distractorGaps = new Set<number>();
    const sameInput = new Set<boolean>();
    for (const correspondence of ['classify', 'coordinates'] as const) {
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({correspondence});
            expect(isFunctionCorrespondencesProblem(data)).toBe(true);
            expect(data.valid.inputs).toHaveLength(data.valid.pairs.length);
            expect(new Set(data.valid.pairs.map(point => point.y)).size).toBeLessThan(data.valid.inputs.length);
            expect(data.alternatives[0].missingInput).not.toBeNull();
            expect(data.alternatives[1].conflictingInput).not.toBeNull();
            const first = data.valid.pairs[0]!;
            patterns.add(data.valid.pairs.map(point => point.y - first.y).join(','));
            const {absent, present} = data.membership;
            const actual = data.valid.pairs.find(point => point.x === absent.x)!;
            distractorGaps.add(absent.y - actual.y);
            sameInput.add(absent.x === present.x);
            expect(isFunctionCorrespondencesProblem({...data, membership: {present: data.membership.absent, absent: data.membership.present}})).toBe(false);
        }
    }
    expect(patterns.size).toBeGreaterThan(35);
    expect(distractorGaps).toEqual(new Set([-3, -2, -1, 1, 2, 3]));
    expect(sameInput).toEqual(new Set([true, false]));
});

it('rejects missing and unrecognized profiles', () => {
    const generator = new FunctionCorrespondencesGenerator();
    expect(() => generator.generate({})).toThrow('correspondence');
    expect(() => generator.generate({correspondence: 'unsupported'} as never)).toThrow('correspondence');
});
