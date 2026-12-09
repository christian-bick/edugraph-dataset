import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';

it('puts every radian, extension, parity, reflection and rotation example on the unit circle', () => {
    const turns = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
        setSeed(1729 * seed);
        for (const relation of ['radian', 'extension', 'reflection', 'rotation', 'parity', 'period'] as const) {
            for (const fn of ['sine', 'cosine', 'tangent'] as const) {
                const profile = relation === 'radian' ? {function: 'sine', relation} as const : {function: fn, relation};
                const {data} = generator.generate({profile});
                const [x, y] = data.endpoint;
                const [baseX, baseY] = data.referenceEndpoint;
                expect(Math.hypot(x, y)).toBeCloseTo(1, 12);
                expect(x).toBeCloseTo(Math.cos(data.inputTwelfths * Math.PI / 12), 12);
                expect(y).toBeCloseTo(Math.sin(data.inputTwelfths * Math.PI / 12), 12);
                if (relation === 'extension') turns.add(data.inputTwelfths < 0 ? 'negative' : 'beyond one turn');
                if (relation === 'rotation') {
                    expect(x).toBeCloseTo(-baseX, 12);
                    expect(y).toBeCloseTo(-baseY, 12);
                }
                if (relation === 'parity') {
                    expect(x).toBeCloseTo(baseX, 12);
                    expect(y).toBeCloseTo(-baseY, 12);
                }
                if (relation === 'period') {
                    expect(data.inputTwelfths - data.referenceTwelfths).toBe(fn === 'tangent' ? 12 : 24);
                    if (fn === 'tangent') expect(y / x).toBeCloseTo(baseY / baseX, 12);
                }
            }
        }
    }
    expect(turns).toEqual(new Set(['negative', 'beyond one turn']));
});
