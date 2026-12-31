import { beforeEach, describe, expect, it } from 'vitest';
import { ShapeEnvShapesGenerator } from './generator.ts';
import { getRandomState, setSeed } from '../../../lib/random.ts';
import { Area } from 'edugraph-ts';
import { GeneratorValidationError } from '../../../lib/errors.ts';

describe('ShapeEnvShapesGenerator', () => {
    let generator: ShapeEnvShapesGenerator;

    beforeEach(() => {
        generator = new ShapeEnvShapesGenerator();
        setSeed(42);
    });

    it('should have the correct type', () => {
        expect(generator.type).toBe('shape');
    });

    it('should throw validation error when no config is provided', () => {
        expect(() => generator.generate({} as any)).toThrow(GeneratorValidationError);
    });

    it('returns no draw for a shape outside the environment catalogue', () => {
        expect(generator.generate({classify: Area.Parallelogram})).toBeNull();
    });

    it('should generate clock when Circle is requested', () => {
        const stub = generator.generate({ classify: Area.Circle });
        expect(stub).not.toBeNull();
        expect(stub!.data.answer).toBe('circle');
        expect(stub!.data.target).toBe('clock');
    });

    it('should generate window when Square is requested', () => {
        const stub = generator.generate({ classify: Area.Square });
        expect(stub).not.toBeNull();
        expect(stub!.data.answer).toBe('square');
        expect(stub!.data.target).toBe('window');
    });

    it('should generate table when Rectangle is requested', () => {
        const stub = generator.generate({ classify: Area.Rectangle });
        expect(stub).not.toBeNull();
        expect(stub!.data.answer).toBe('rectangle');
        expect(stub!.data.target).toBe('table');
    });

    it('should generate pennant when Triangle is requested', () => {
        const stub = generator.generate({ classify: Area.Triangle });
        expect(stub).not.toBeNull();
        expect(stub!.data).toEqual({ answer: 'triangle', target: 'pennant' });
    });

    it('should generate honeycomb cell when Hexagon is requested', () => {
        const stub = generator.generate({ classify: Area.Hexagon });
        expect(stub).not.toBeNull();
        expect(stub!.data).toEqual({ answer: 'hexagon', target: 'honeycomb cell' });
    });

    it.each([
        [Area.Cube, 'wooden block', 'cube'],
        [Area.Sphere, 'rubber ball', 'sphere'],
        [Area.Cone, 'party hat', 'cone'],
        [Area.Cylinder, 'food can', 'cylinder']
    ] as const)('generates the whole-object witness for %s without drawing randomness', (classify, target, answer) => {
        const before = getRandomState();
        const first = generator.generate({classify});
        expect(first?.data).toEqual({target, answer});
        expect(generator.generate({classify})?.data).not.toBe(first?.data);
        expect(getRandomState()).toEqual(before);
    });
});
