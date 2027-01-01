import {expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {isConeOrSphereSurface, isCylinderSurfaceProblem} from '../../../types/problem-guards/curved-solid-surface.ts';
import {CurvedSolidSurfaceRelationsGenerator} from './generator.ts';

const generator = new CurvedSolidSurfaceRelationsGenerator();

it('draws the complete cylinder domain with an exact circular width, disk and surface area', () => {
    const draw = vi.spyOn(rng, 'random');
    try {
        for (let radiusIndex = 0; radiusIndex < 6; radiusIndex++) {
            for (let heightIndex = 0; heightIndex < 5; heightIndex++) {
                draw.mockClear().mockReturnValueOnce((radiusIndex + 0.5) / 6).mockReturnValueOnce((heightIndex + 0.5) / 5);
                const {data} = generator.generate({solid: 'cylinder'});
                const radius = radiusIndex + 2;
                const height = radius + heightIndex + 2;
                if (!isCylinderSurfaceProblem(data)) throw Error('Expected the original cylinder payload.');
                expect(draw).toHaveBeenCalledTimes(2);
                expect(data.radius).toBe(radius);
                expect(data.height).toBe(height);
                expect(data.circumferencePiCoefficient).toBe(2 * radius);
                expect(data.diskAreaPiCoefficient).toBe(radius ** 2);
                expect(data.surfaceAreaPiCoefficient).toBe(2 * radius * (height + radius));
                expect(isCylinderSurfaceProblem(data)).toBe(true);
            }
        }
    } finally { draw.mockRestore(); }
});

it('replays the complete exact surface for the same seed', () => {
    rng.setSeed(500);
    const first = generator.generate({solid: 'cylinder'});
    rng.setSeed(500);
    expect(generator.generate({solid: 'cylinder'})).toEqual(first);
});

it('rejects invalid solid configurations before sampling', () => {
    const draw = vi.spyOn(rng, 'random');
    try {
        expect(() => generator.generate({solid: undefined})).toThrow('solid');
        expect(() => generator.generate({solid: 'prism'} as never)).toThrow('curved solid');
        expect(draw).not.toHaveBeenCalled();
    } finally { draw.mockRestore(); }
});

it.each(['cone', 'sphere'] as const)('generates the exact %s surface coefficients', solid => {
    const values = new Set<number>();
    for (let seed = 0; seed < 80; seed++) {
        rng.setSeed(seed);
        const {data} = generator.generate({solid});
        expect(isConeOrSphereSurface(data)).toBe(true);
        expect(data.solid).toBe(solid);
        values.add(data.surfaceAreaPiCoefficient);
    }
    expect(values.size).toBeGreaterThan(6);
});
