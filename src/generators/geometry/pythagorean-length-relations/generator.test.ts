import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {PythagoreanLengthRelationsGenerator} from './generator.ts';

const generator = new PythagoreanLengthRelationsGenerator();

describe('PythagoreanLengthRelationsGenerator', () => {
    it.each(['plane', 'space', 'coordinate'] as const)('generates a valid %s configuration', context => {
        setSeed(context);
        const {data} = generator.generate({context});
        expect(data.context).toBe(context);
        expect(data.hypotenuseSquared).toBe(data.firstLeg ** 2 + data.secondLeg ** 2);
        expect(data.hypotenuse ** 2).toBeCloseTo(data.hypotenuseSquared);
        expect(data.end[0] - data.start[0]).toBe(data.firstLeg);
        expect(data.end[1] - data.start[1]).toBe(data.secondLeg);
        if (data.context === 'space') expect(Math.hypot(...data.floorEdges)).toBe(data.firstLeg);
    });

    it('rejects unknown geometry profiles', () => {
        expect(() => generator.generate({context: 'invalid'} as never)).toThrow('Unsupported context.');
    });
});
