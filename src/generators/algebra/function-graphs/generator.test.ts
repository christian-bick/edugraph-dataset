import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isFunctionGraphsProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {FunctionGraphsGenerator} from './generator.ts';

it('generates checked mathematical evidence in every profile', () => {
    const generator = new FunctionGraphsGenerator();
    const shapes = new Set<string>(), intervals = new Set<string>();
    for (const relation of ['affine', 'quadratic', 'piecewise'] as const) {
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({relation});
            expect(isFunctionGraphsProblem(data)).toBe(true);
            expect(data.relation.kind).toBe(relation);
            if (data.relation.kind === 'quadratic') expect(data.relation.firstRate).not.toBe(data.relation.secondRate);
            if (data.relation.kind === 'piecewise') {
                expect(data.relation.segments.filter(segment => segment.form === 'curved')).toHaveLength(1);
                expect(new Set(data.relation.segments.map(segment => segment.direction)).size).toBe(3);
                shapes.add(data.relation.segments.map(segment => `${segment.direction}-${segment.form}`).join(','));
                intervals.add(data.relation.segments.map(segment => segment.end.x).join(','));
            }
            expect(isFunctionGraphsProblem({...data, relation: {kind: 'piecewise', segments: []}})).toBe(false);
        }
    }
    expect(shapes.size).toBe(12);
    expect(intervals.size).toBeGreaterThan(15);
});

it('rejects missing and unrecognized profiles', () => {
    const generator = new FunctionGraphsGenerator();
    expect(() => generator.generate({})).toThrow('relation');
    expect(() => generator.generate({relation: 'unsupported'} as never)).toThrow('relation');
});
