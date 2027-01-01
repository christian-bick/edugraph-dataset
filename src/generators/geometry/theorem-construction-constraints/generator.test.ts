import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isTheoremConstruction} from '../../../types/problem-guards/theorem-construction.ts';
import {constructionTriangle, pointDistanceSquared, scaleConstruction} from '../../../types/theorem-construction.ts';
import {TheoremConstructionConstraintsGenerator} from './generator.ts';

const generator = new TheoremConstructionConstraintsGenerator();

it.each(['pythagoras', 'similarity'] as const)('generates exact feasible %s constructions', theorem => {
    const distinct = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({theorem});
        expect(data.theorem).toBe(theorem);
        expect(isTheoremConstruction(data)).toBe(true);
        const original = constructionTriangle(data);
        if (data.theorem === 'pythagoras') {
            expect(pointDistanceSquared(original[1], original[2])).toBe(data.targetSquared);
        } else {
            const image = scaleConstruction(original, data.factor);
            for (const [a, b] of [[0, 1], [1, 2], [0, 2]] as const) {
                expect(pointDistanceSquared(image[a], image[b])).toBe(pointDistanceSquared(original[a], original[b]) * data.factor ** 2);
            }
        }
        distinct.add(JSON.stringify(data));
    }
    expect(distinct.size).toBeGreaterThan(8);
});

it('rejects missing and unsupported theorem selections', () => {
    expect(() => generator.generate({})).toThrow('Required field "theorem"');
    expect(() => generator.generate({theorem: 'trigonometry'} as never)).toThrow('Choose');
});
