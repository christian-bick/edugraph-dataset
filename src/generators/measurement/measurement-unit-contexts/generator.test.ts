import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {unitChoiceScales, type UnitChoiceScale} from '../../../types/measurement-unit-choice.ts';
import {compareScaleCounts, isMeasurementUnitChoiceProblem, repeatableUnitCounts, turnChoiceDegrees}
    from '../../../types/problem-guards/measurement-unit-choice.ts';
import {MeasurementUnitContextsGenerator} from './generator.ts';

const generator = new MeasurementUnitContextsGenerator();
describe('choice of suitable measurement units', () => {
    it.each(['strips', 'tiles', 'cubes'] as const)('uses equal %s and exact recalibrated counts', profile => {
        const choices = new Set<string>();
        const amounts = new Set<number>();
        for (let seed = 0; seed < 35; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            expect(isMeasurementUnitChoiceProblem(data)).toBe(true);
            if (data.kind !== 'repeatable-unit-choice') throw new Error('Expected repeatable measurement.');
            const {count, standardCount} = repeatableUnitCounts(data);
            const power = profile === 'strips' ? 1 : profile === 'tiles' ? 2 : 3;
            expect(count).toBe(data.extent.columns * data.extent.rows * data.extent.layers);
            expect(standardCount).toBe(count * data.sideCentimeters ** power);
            choices.add(data.available);
            amounts.add(standardCount);
        }
        expect(choices.size).toBe(2);
        expect(amounts.size).toBeGreaterThan(2);
    });

    it.each(Object.keys(unitChoiceScales) as UnitChoiceScale[])('offers exact wider and finer recording cases for %s', profile => {
        const choices = new Set<string>();
        for (let seed = 0; seed < 30; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            expect(isMeasurementUnitChoiceProblem(data)).toBe(true);
            if (data.kind !== 'scaled-unit-choice') throw new Error('Expected scale choice.');
            expect(data.scale).toBe(profile);
            const {factor} = unitChoiceScales[profile];
            const comparison = compareScaleCounts(data);
            choices.add(comparison.preferred);
            expect(comparison.exactLarge).toBe(data.smallerCount % factor === 0);
            if (comparison.exactLarge) expect(comparison.wholeLarge * factor).toBe(data.smallerCount);
            else {
                expect(comparison.wholeLarge * factor).toBeLessThan(data.smallerCount);
                expect((comparison.wholeLarge + 1) * factor).toBeGreaterThan(data.smallerCount);
            }
        }
        expect(choices.size).toBe(2);
    });

    it('produces proper turn fractions and a useful variety of both angle formats', () => {
        const formats = new Set<string>();
        for (let seed = 0; seed < 30; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile: 'angle'});
            expect(isMeasurementUnitChoiceProblem(data)).toBe(true);
            if (data.kind !== 'turn-unit-choice') throw new Error('Expected angle choice.');
            expect(turnChoiceDegrees).toContain(data.degrees);
            expect(data.degrees).toBeGreaterThan(0);
            expect(data.degrees).toBeLessThan(360);
            formats.add(data.display);
        }
        expect(formats.size).toBe(2);
        expect(isMeasurementUnitChoiceProblem({kind: 'turn-unit-choice', degrees: 360, display: 'degrees'})).toBe(false);
        expect(isMeasurementUnitChoiceProblem({kind: 'scaled-unit-choice', scale: 'volume', smallerCount: 0})).toBe(false);
        expect(isMeasurementUnitChoiceProblem({kind: 'repeatable-unit-choice', piece: 'cubes',
            available: 'calibrated', extent: {columns: 2, rows: 1, layers: 2}, sideCentimeters: 3})).toBe(false);
        expect(() => generator.generate({profile: 'unsupported'} as never)).toThrow(/authored measurement-unit context/);
        expect(() => generator.generate({} as never)).toThrow();
    });
});
