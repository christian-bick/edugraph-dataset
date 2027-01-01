import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isQuadrilateralSideRelationsProblem, quadrilateralSideRelations} from '../../../types/geometry-classification.ts';
import {QuadrilateralSideRelationsGenerator} from './generator.ts';

const generator = new QuadrilateralSideRelationsGenerator();

it.each([
    ['parallelogram', 2, false], ['trapezoid', 1, false], ['kite', 0, true]
] as const)('generates the exact %s side relations with varied orientations', (family, oppositePairs, kitePairing) => {
    const vertices = new Set<string>();
    for (let seed = 0; seed < 70; seed++) {
        setSeed(seed);
        const {data} = generator.generate({family});
        const relations = quadrilateralSideRelations(data);
        expect(relations.parallel.filter(Boolean)).toHaveLength(oppositePairs);
        expect(relations.kitePairing !== null).toBe(kitePairing);
        expect(isQuadrilateralSideRelationsProblem(data)).toBe(true);
        vertices.add(JSON.stringify(data.vertices));
        setSeed(seed);
        expect(generator.generate({family})).toEqual({data});
    }
    expect(vertices.size).toBeGreaterThan(20);
});

it('rejects unsupported families and nonconvex or unrelated sides', () => {
    expect(() => generator.generate({})).toThrow('family');
    expect(() => generator.generate({family: 'rhombus' as never})).toThrow('supported');
    expect(isQuadrilateralSideRelationsProblem({kind: 'quadrilateral-side-relations', vertices: [[0, 0], [3, 5], [0, 4], [4, 0]]})).toBe(false);
    expect(isQuadrilateralSideRelationsProblem({kind: 'quadrilateral-side-relations', vertices: [[0, 0], [3, 0], [2, 2], [0, 4]]})).toBe(false);
});
