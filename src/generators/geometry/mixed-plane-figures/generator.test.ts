import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {buildMixedPlaneFigure} from '../../../types/mixed-plane-figure.ts';
import {isMixedPlaneFigure} from '../../../types/problem-guards/mixed-plane-figure.ts';
import {MixedPlaneFiguresGenerator} from './generator.ts';

it('omits the shared edges while retaining the two exact circular formula terms', () => {
    const data = buildMixedPlaneFigure('roof-and-cap', 6, 8, 4, 3);
    expect(data.perimeter.segments.map(segment => segment.length)).toEqual([5, 5, 6, 8]);
    expect(data.perimeter.straightLength).toBe(24);
    expect(data.perimeter.arc).toEqual({from: [6, 0], to: [6, 8], radius: 4});
    expect(data.area).toEqual({base: 48, roof: 12, extension: 0, piCoefficient: 8});
});

it('adds the lower rectangular extension and retains the exposed step', () => {
    const data = buildMixedPlaneFigure('step', 6, 8, 4, 3);
    expect(data.perimeter.segments.map(segment => segment.length)).toEqual([6, 4, 3, 4, 9, 8]);
    expect(data.perimeter.straightLength).toBe(34);
    expect(data.area.extension).toBe(12);
});

it.each(['step', 'roof', 'cap', 'roof-and-cap'] as const)('varies the dimensions and preserves the %s geometry', figure => {
    const generator = new MixedPlaneFiguresGenerator();
    const dimensions = new Set<string>();
    for (let seed = 0; seed < 35; seed++) {
        setSeed(seed);
        const {data} = generator.generate({figure});
        expect(data.figure).toBe(figure);
        expect(isMixedPlaneFigure(data)).toBe(true);
        expect(data.perimeter.segments.every(segment => Number.isSafeInteger(segment.length) && segment.length > 0)).toBe(true);
        dimensions.add(`${data.width}/${data.height}`);
        setSeed(seed);
        expect(generator.generate({figure}).data).toEqual(data);
    }
    expect(dimensions.size).toBeGreaterThan(7);
});

it('rejects a missing figure profile', () => {
    const generator = new MixedPlaneFiguresGenerator();
    expect(() => generator.generate({})).toThrow('Required field "figure"');
    expect(() => generator.generate({figure: 'ellipse'} as never)).toThrow('stepped outline');
});
