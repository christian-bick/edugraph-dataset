import {describe, expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isRightPrismMeasuresProblem} from '../../../types/problem-guards/right-prism-measures.ts';
import type {RightPrismMeasuresProblem} from '../../../types/problems.ts';
import {RightPrismMeasuresGenerator} from './generator.ts';

const generator = new RightPrismMeasuresGenerator();
const fixed: RightPrismMeasuresProblem = {
    kind: 'right-prism-measures', task: 'surface', unit: 'cm', length: 10,
    base: {kind: 'trapezoid', lower: 9, upper: 6, height: 4, slant: 5}, baseArea: 30,
    lateralAreas: [90, 50, 60, 40], volume: 300, surfaceArea: 300
};

describe('nonrectangular right prism evidence', () => {
    it.each(['triangle-volume', 'trapezoid-volume', 'trapezoid-surface'] as const)('supplies exact dimensions and derived measures for %s', profile => {
        const units = new Set<string>();
        const outcomes = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const data = generator.generate({profile}).data;
            expect(isRightPrismMeasuresProblem(data)).toBe(true);
            expect(data.base.kind).toBe(profile === 'triangle-volume' ? 'triangle' : 'trapezoid');
            expect(data.task).toBe(profile === 'trapezoid-surface' ? 'surface' : 'volume');
            expect(data.lateralAreas.length).toBe(data.base.kind === 'triangle' ? 3 : 4);
            units.add(data.unit);
            outcomes.add(data.baseArea);
            setSeed(seed);
            expect(generator.generate({profile}).data).toEqual(data);
        }
        expect(units.size).toBe(2);
        expect(outcomes.size).toBeGreaterThanOrEqual(3);
    });

    it('checks one independent face oracle and rejects incorrect shape, order, and measure', () => {
        expect(isRightPrismMeasuresProblem(fixed)).toBe(true);
        expect(isRightPrismMeasuresProblem({...fixed, base: {...fixed.base, slant: 7}})).toBe(false);
        expect(isRightPrismMeasuresProblem({...fixed, baseArea: 45})).toBe(false);
        expect(isRightPrismMeasuresProblem({...fixed, volume: 400})).toBe(false);
        expect(isRightPrismMeasuresProblem({...fixed, lateralAreas: [...fixed.lateralAreas].reverse()})).toBe(false);
        expect(isRightPrismMeasuresProblem({...fixed, surfaceArea: 240})).toBe(false);
        expect(isRightPrismMeasuresProblem({...fixed, unit: 'L'})).toBe(false);
        const triangle = generator.generate({profile: 'triangle-volume'}).data;
        expect(isRightPrismMeasuresProblem({...triangle, task: 'surface'})).toBe(false);
    });

    it('rejects absent and unsupported profiles', () => {
        expect(() => generator.generate({})).toThrow(GeneratorValidationError);
        expect(() => generator.generate({profile: 'cylinder'} as never)).toThrow(GeneratorValidationError);
    });
});
