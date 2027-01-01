import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {spatialAdd, spatialCross, spatialScale} from '../../../types/spatial-affine-objects.ts';
import {VectorBoundedFiguresGenerator} from './generator.ts';

it.each([2, 3] as const)('builds exact paths and edge relations in %s dimensions', dimension => {
    const generator = new VectorBoundedFiguresGenerator();
    const outcomes = new Set<boolean>();
    for (let seed = 0; seed < 40; seed += 1) {
        setSeed(seed);
        const {data} = generator.generate({dimension, profile: 'recover'});
        if (data.profile !== 'recover') throw Error('Expected the composed route.');
        expect(data.route.reduce((point, step) => spatialAdd(point, spatialScale(step.direction, step.factor)), data.vertices[0]!.point)).toEqual(data.result.point);
        const {data: test} = generator.generate({dimension, profile: 'parallel'});
        if (test.profile !== 'parallel') throw Error('Expected the edge pair.');
        const coplanarDirections = spatialCross(test.edges[0].direction, test.edges[1].direction).every(value => value === 0);
        expect(test.parallelFactor !== null).toBe(coplanarDirections);
        outcomes.add(coplanarDirections);
        const {data: right} = generator.generate({dimension, profile: 'perpendicular'});
        if (right.profile !== 'perpendicular') throw Error('Expected the perpendicularity example.');
        expect(right.dot).toBe(right.edges[0].direction.reduce((sum, component, index) => sum + component * right.edges[1].direction[index]!, 0));
    }
    expect(outcomes.size).toBe(2);
});

it('rejects an empty configuration', () => {
    expect(() => new VectorBoundedFiguresGenerator().generate({})).toThrow('Required field "dimension" is missing.');
});
