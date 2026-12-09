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

it('preserves finite lookup inputs and supplies both discrete and continuous domain contexts', () => {
    const generator = new FunctionGraphsGenerator();
    const inputs = new Set<number>(), contexts = new Set<string>();
    for (let seed = 0; seed <= 30; seed++) {
        setSeed(1949 * seed);
        const {relation} = generator.generate({relation: 'lookup'}).data;
        if (relation.kind !== 'lookup') throw new Error('Expected lookup evidence.');
        expect(relation.inDomain).toBe(true);
        expect(relation.rule.points.some(point => point.x === relation.asked)).toBe(true);
        for (const point of relation.rule.points) expect(point.y).toBe(relation.rule.slope * point.x + relation.rule.intercept);
        inputs.add(relation.asked);
        const context = generator.generate({relation: 'context-domain'}).data.relation;
        if (context.kind !== 'context-domain') throw new Error('Expected domain evidence.');
        expect(context.points[0]?.x).toBe(0);
        expect(context.points.every((point, index) => point.x === index)).toBe(true);
        contexts.add(context.context);
    }
    expect(Math.min(...inputs)).toBeLessThan(0);
    expect(Math.max(...inputs)).toBeGreaterThan(0);
    expect(contexts).toEqual(new Set(['engines', 'tank']));
});
