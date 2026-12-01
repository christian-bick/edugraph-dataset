import {describe, expect, it} from 'vitest';
import {buildMeasurementConversionStoryPresentation, isValidMeasurementConversionStory} from './helpers.ts';
import {pairs, storyFor} from './fixtures.ts';

describe('measurement conversion story contract', () => {
    it.each(pairs)('keeps exact factor and addition relationships in both directions for $id', pair => {
        for (const sourceSide of ['larger', 'smaller'] as const) {
            for (const numberKind of ['integer', 'decimal'] as const) {
                const data = storyFor(pair, sourceSide, numberKind);
                const presentation = buildMeasurementConversionStoryPresentation(data);
                expect(isValidMeasurementConversionStory(data)).toBe(true);
                expect(presentation.story).toContain(sourceSide === 'larger'
                    ? pair.largerUnit.replace('-', ' ') : pair.smallerUnit.replace('-', ' '));
                expect(presentation.story).toContain(sourceSide === 'larger'
                    ? pair.smallerUnit.replace('-', ' ') : pair.largerUnit.replace('-', ' '));
                expect(presentation.factorEquation).toContain(sourceSide === 'larger' ? ' × ' : ' ÷ ');
                expect(presentation.additionEquation).toContain(` = ${presentation.answer}`);
                const numbers = presentation.totalEquation.replaceAll(',', '').match(/\d+(?:\.\d+)?/g)!.map(Number);
                const source = (sourceSide === 'larger'
                    ? data.conversion.largerHundredths : data.conversion.smallerHundredths) / 100;
                expect(numbers).toEqual([source, pair.factor, data.additionalTargetHundredths / 100,
                    data.totalTargetHundredths / 100]);
                const [first, factor, additional, total] = numbers;
                expect((sourceSide === 'larger' ? first * factor : first / factor) + additional)
                    .toBeCloseTo(total, 10);
                expect(presentation.totalEquation).toContain(sourceSide === 'larger' ? ' × ' : ' ÷ ');
                expect(presentation.totalEquation).toContain(' + ');
            }
        }
    });

    it.each([
        {pair: pairs[0], sourceSide: 'larger', larger: 90, smaller: 90_000, additional: 20_025,
            total: 110_025, equation: '0.9 × 1,000 + 200.25 = 1,100.25', unit: 'meters'},
        {pair: pairs[4], sourceSide: 'smaller', larger: 60, smaller: 60_000, additional: 225,
            total: 285, equation: '600 ÷ 1,000 + 2.25 = 2.85', unit: 'liters'}
    ] as const)('shows the complete calculation for the $unit regression', example => {
        const data = {...storyFor(example.pair, example.sourceSide, 'decimal'),
            conversion: {largerHundredths: example.larger, smallerHundredths: example.smaller},
            additionalTargetHundredths: example.additional, totalTargetHundredths: example.total};
        expect(isValidMeasurementConversionStory(data)).toBe(true);
        const presentation = buildMeasurementConversionStoryPresentation(data);
        expect(presentation.totalEquation).toBe(example.equation);
        expect(presentation.targetUnitPlural).toBe(example.unit);
    });

    it('rejects any broken factor, total, profile, pair, or unsafe count', () => {
        const data = storyFor(pairs[0], 'smaller', 'decimal');
        expect(isValidMeasurementConversionStory({
            ...data, conversion: {...data.conversion, smallerHundredths: 125_001}
        })).toBe(false);
        expect(isValidMeasurementConversionStory({...data, totalTargetHundredths: 276})).toBe(false);
        expect(isValidMeasurementConversionStory({...data, numberKind: 'integer'})).toBe(false);
        expect(isValidMeasurementConversionStory({
            ...data, pair: {...data.pair, factor: 100}
        })).toBe(false);
        expect(isValidMeasurementConversionStory({...data, additionalTargetHundredths: 0})).toBe(false);
        expect(isValidMeasurementConversionStory({
            ...data, additionalTargetHundredths: Number.MAX_SAFE_INTEGER
        })).toBe(false);
        const integer = storyFor(pairs[3], 'larger', 'integer');
        expect(isValidMeasurementConversionStory({
            ...integer, additionalTargetHundredths: 325, totalTargetHundredths: 3525
        })).toBe(false);
    });
});
