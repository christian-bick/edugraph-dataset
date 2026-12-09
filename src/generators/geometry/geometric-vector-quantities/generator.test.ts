import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {geometricVectorQuantity, isGeometricVectorQuantity} from '../../../types/problem-guards/vector-quantity.ts';
import {GeometricVectorQuantitiesGenerator} from './generator.ts';

const generator = new GeometricVectorQuantitiesGenerator();
it.each(['quantity', 'notation', 'displacement'] as const)('supplies a complete directed quantity under the %s profile', focus => {
    const kinds = new Set<string>(), signs = new Set<number>(), scales = new Set<number>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({focus});
        setSeed(seed);
        expect(generator.generate({focus}).data).toEqual(data);
        expect(isGeometricVectorQuantity(data)).toBe(true);
        const delta = data.terminal.map((v, i) => v - data.initial[i]!);
        expect(data.components).toEqual(delta);
        expect(data.gridMagnitude ** 2).toBe(delta[0]! ** 2 + delta[1]! ** 2);
        expect(data.physicalMagnitude).toBe(data.gridMagnitude * data.unitsPerSquare);
        expect(data.heading[0] * delta[1]! - data.heading[1] * delta[0]!).toBe(0);
        expect(data.heading[0] * delta[0]! + data.heading[1] * delta[1]!).toBeGreaterThan(0);
        if (focus === 'displacement') expect(data.initial.every(v => v !== 0)).toBe(true);
        kinds.add(data.quantity);
        data.components.forEach(v => signs.add(Math.sign(v)));
        scales.add(data.unitsPerSquare);
    }
    expect(kinds).toEqual(new Set(['velocity', 'displacement', 'force']));
    expect(signs).toEqual(new Set([-1, 0, 1]));
    expect(scales).toEqual(new Set([1, 2, 3]));
});

it('rejects zero directions, mismatched witnesses and unsupported mathematical profiles', () => {
    const data = geometricVectorQuantity('force', 'w', [2, 1], [-1, 5], 2, 8);
    for (const bad of [null, {}, {...data, terminal: data.initial}, {...data, physicalMagnitude: 8},
        {...data, heading: data.heading.map(n => -n)}, {...data, unitsPerSquare: 0}, {...data, terminal: [5, 6]},
        {...data, initial: [-Number.MAX_SAFE_INTEGER, 1], terminal: [Number.MAX_SAFE_INTEGER, 1]}]) {
        expect(isGeometricVectorQuantity(bad)).toBe(false);
    }
    expect(() => generator.generate({focus: 'labels'} as never)).toThrow();
    expect(() => generator.generate(null as never)).toThrow();
});
