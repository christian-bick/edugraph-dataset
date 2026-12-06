import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isScaleDrawingFigureProblem} from '../../../types/problem-guards/scale-drawing-figure.ts';
import {drawScaleDrawing} from '../scale-drawing-draw.ts';
import {ScaleDrawingFiguresGenerator} from './generator.ts';
import type {ScaleDrawingFiguresGeneratorConfig} from './spec.ts';

const generator = new ScaleDrawingFiguresGenerator();
const profiles = ['length', 'area'] as const;

describe('scale-drawing figures', () => {
    it.each(profiles)('produces exact corresponding dimensions for %s', profile => {
        const variety = new Set<string>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            expect(data.profile).toBe(profile);
            expect(isScaleDrawingFigureProblem(data)).toBe(true);
            expect(isScaleDrawingFigureProblem({...data, actual: {...data.actual, width: {...data.actual.width, numerator: data.actual.width.numerator + 1}}})).toBe(false);
            variety.add(JSON.stringify(data));
        }
        expect(variety.size).toBeGreaterThan(30);
    });

    it('squares the linear area multiplier and varies drawing direction', () => {
        const directions = new Set<string>();
        const sides = new Set<string>();
        for (let seed = 0; seed < 40; seed++) {
            setSeed(seed);
            const area = generator.generate({profile: 'area'}).data;
            const reproduction = drawScaleDrawing('reproduce');
            const length = generator.generate({profile: 'length'}).data;
            if (area.profile !== 'area' || reproduction.profile !== 'reproduce' || length.profile !== 'length') throw new Error('Wrong profile.');
            expect(isScaleDrawingFigureProblem({...area, areaMultiplier: area.scale.actualPerDrawingUnit})).toBe(false);
            expect(isScaleDrawingFigureProblem({...reproduction, newScale: reproduction.scale})).toBe(false);
            expect(isScaleDrawingFigureProblem({...reproduction, drawingMultiplier: {numerator: 1, denominator: 1}})).toBe(false);
            directions.add(reproduction.drawingMultiplier.numerator > reproduction.drawingMultiplier.denominator ? 'larger' : 'smaller');
            sides.add(length.measuredSide);
        }
        expect(directions).toEqual(new Set(['larger', 'smaller']));
        expect(sides).toEqual(new Set(['width', 'height']));
    });

    it('rejects invalid configurations', () => {
        expect(() => generator.generate({} as ScaleDrawingFiguresGeneratorConfig)).toThrow();
        expect(() => generator.generate({profile: 'angle'} as unknown as ScaleDrawingFiguresGeneratorConfig)).toThrow();
    });
});
