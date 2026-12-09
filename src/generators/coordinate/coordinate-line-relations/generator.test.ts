import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

it.each(['parallel', 'perpendicular'] as const)('certifies incidence, slopes and the comparison for %s lines', relation => {
    const cases = new Set<boolean>(),
        directions = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({relation});
        const [[ax, ay], [bx, by]] = data.reference,
            [px, py] = data.through,
            [qx, qy] = data.candidatePoint,
            [a, b, c] = data.equation;
        const dx = bx - ax,
            dy = by - ay,
            ux = qx - px,
            uy = qy - py;
        expect(dx * (py - ay) - dy * (px - ax)).not.toBe(0);
        expect(a * px + b * py).toBe(c);
        expect(a * data.requiredDirection[0] + b * data.requiredDirection[1]).toBe(0);
        expect(data.direction).toEqual([dx, dy]);
        expect(data.candidateTest).toBe(relation === 'parallel' ? dx * uy - dy * ux : dx * ux + dy * uy);
        expect(a * qx + b * qy === c).toBe(data.candidateFits);
        cases.add(data.candidateFits);
        directions.add(dx === 0 ? 'vertical' : dy === 0 ? 'horizontal' : 'slanted');
        setSeed(seed);
        expect(generator.generate({relation}).data).toEqual(data);
    }
    expect(directions.size).toBe(3);
    expect(cases.size).toBe(2);
});
it('rejects unknown and incomplete relation selections', () => {
    for (const config of [{}, {relation: 'coincident'}]) expect(() => generator.generate(config as never)).toThrow();
});
