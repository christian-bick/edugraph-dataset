import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isFunctionGraphsProblem} from '../../../types/problem-guards/grade-08-functions-statistics.ts';
import {FunctionGraphsGenerator} from './generator.ts';

it('generates checked mathematical evidence in every profile', () => {
    const generator = new FunctionGraphsGenerator();
    for (const relation of ['affine', 'quadratic', 'piecewise'] as const) {
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({relation});
            expect(isFunctionGraphsProblem(data)).toBe(true);
            expect(data.relation.kind).toBe(relation);
            if (data.relation.kind === 'quadratic') expect(data.relation.firstRate).not.toBe(data.relation.secondRate);
            if (data.relation.kind === 'piecewise') {
                expect(data.relation.segments.map(segment => segment.form)).toEqual(['straight', 'straight', 'curved']);
                expect(new Set(data.relation.segments.map(segment => segment.direction)).size).toBe(3);
            }
            expect(isFunctionGraphsProblem({...data, relation: {kind: 'piecewise', segments: []}})).toBe(false);
        }
    }
});

it('rejects missing and unrecognized profiles', () => {
    const generator = new FunctionGraphsGenerator();
    expect(() => generator.generate({})).toThrow('relation');
    expect(() => generator.generate({relation: 'unsupported'} as never)).toThrow('relation');
});
