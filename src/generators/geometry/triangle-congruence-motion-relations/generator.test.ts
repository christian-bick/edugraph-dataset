import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {EuclideanTriangle} from '../../../types/euclidean-proof-problems.ts';
import {isTriangleMotionProof} from '../../../types/problem-guards/triangle-motion-proof.ts';
import {TriangleCongruenceMotionRelationsGenerator} from './generator.ts';

const generator = new TriangleCongruenceMotionRelationsGenerator();
const area = ([a, b, c]: EuclideanTriangle) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
describe('general triangle motion arguments', () => {
    it.each(['correspondence', 'asa', 'sas', 'sss'] as const)('generates valid triangles of either orientation under %s', criterion => {
        const orientations = new Set<number>();
        for (let seed = 0; seed < 100; seed++) {
            setSeed(seed);
            const {data} = generator.generate({criterion});
            expect(isTriangleMotionProof(data)).toBe(true);
            const [source, target] = data.triangles;
            expect(Math.abs(area(source))).toBe(Math.abs(area(target)));
            orientations.add(Math.sign(area(source) * area(target)));
            const branch = data.derivations.at(-1)!;
            expect(branch.steps.map(step => step.by)).toEqual(['translation-and-rotation', 'base-line-reflection',
                criterion === 'asa' ? 'two-rays' : criterion === 'sss' ? 'two-distances' : 'ray-and-distance', 'composition-of-isometries']);
        }
        expect(orientations).toEqual(new Set([-1, 1]));
    });
    it('does not assume the converse while proving the forward direction', () => {
        const {data} = generator.generate({criterion: 'correspondence'});
        expect(data.givens).toEqual([]);
        expect(data.derivations[0]).toEqual({assumptions: ['rigid-motion-map'], steps: [{result: 'all-parts-equal', by: 'isometry-invariants'}]});
        expect(data.derivations[1]!.assumptions).toHaveLength(6);
        expect(data.derivations[1]!.assumptions).not.toContain('rigid-motion-map');
    });
    it('uses exactly the criterion hypotheses and rejects incomplete or corrupted proof evidence', () => {
        expect(generator.generate({criterion: 'asa'}).data.givens).toEqual(['first-angle', 'base-length', 'second-angle']);
        expect(generator.generate({criterion: 'sas'}).data.givens).toEqual(['base-length', 'first-angle', 'first-leg']);
        const {data} = generator.generate({criterion: 'sss'});
        expect(data.givens).toEqual(['base-length', 'first-leg', 'second-leg']);
        expect(isTriangleMotionProof({...data, givens: ['base-length', 'first-leg', 'first-angle']})).toBe(false);
        expect(isTriangleMotionProof({...data, derivations: [{assumptions: [], steps: []}]})).toBe(false);
        const [left, right] = data.triangles;
        expect(isTriangleMotionProof({...data, triangles: [left, [right[0], right[1], {...right[2], x: right[2].x + 1}]]})).toBe(false);
        expect(isTriangleMotionProof({...data, triangles: [left, [right[0], right[1], right[1]]]})).toBe(false);
        expect(isTriangleMotionProof({...data, triangles: [left, left]})).toBe(false);
        expect(isTriangleMotionProof(null)).toBe(false);
        expect(() => generator.generate({} as never)).toThrow();
        expect(() => generator.generate({criterion: 'aaa'} as never)).toThrow('criterion');
    });
});
