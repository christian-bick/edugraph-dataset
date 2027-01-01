import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {RatioConstructionConstraintsGenerator} from './generator.ts';

const generator = new RatioConstructionConstraintsGenerator();
it.each(['sine', 'cosine', 'tangent'] as const)('generates exact scale constraints for %s', ratio => {
    const sizes = new Set<string>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({ratio});
        expect(data.ratio).toBe(ratio);
        expect(data.adjacent ** 2 + data.opposite ** 2).toBe(data.hypotenuse ** 2);
        sizes.add(String(data.adjacent) + ',' + String(data.opposite));
    }
    expect(sizes.size).toBe(8);
});

it('rejects unsupported ratios', () => {
    expect(() => generator.generate({ratio: 'secant'} as never)).toThrow('side ratio');
});

it('rejects an empty configuration', () => {
    expect(() => new RatioConstructionConstraintsGenerator().generate({})).toThrow('Required field "ratio" is missing.');
});
