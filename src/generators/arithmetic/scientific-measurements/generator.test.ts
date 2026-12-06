import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {ScientificMeasurementsGenerator} from './generator.ts';

it.each(['small', 'large'] as const)('draws exact base-ten witnesses for %s measurements', profile => {
    const generator = new ScientificMeasurementsGenerator();
    for (let seed = 0; seed < 20; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile});
        expect(Number(data.millimetres.decimal)).toBeCloseTo(1000 * Number(data.metres.decimal));
        expect(Number(data.kilometres.decimal)).toBeCloseTo(Number(data.metres.decimal) / 1000);
        expect(Math.sign(data.metres.exponent)).toBe(profile === 'small' ? -1 : 1);
        expect((profile === 'small' ? data.millimetres : data.kilometres).exponent).toBe(0);
    }
});

it('rejects an unknown magnitude profile', () => {
    expect(() => new ScientificMeasurementsGenerator().generate({profile: 'invalid'} as never)).toThrow();
});
