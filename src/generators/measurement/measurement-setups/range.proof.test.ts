import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {setSeed} from '../../../lib/random.ts';
import type {MeasurementSetupProblem} from '../../../types/problems.ts';
import {MeasurementSetupsGenerator} from './generator.ts';

const generator = new MeasurementSetupsGenerator();

function projectedQuantities(data: MeasurementSetupProblem): number[] {
    switch (data.instrument) {
        case 'ruler':
            return [0, data.lengthCentimetres, data.scaleLengthCentimetres, data.alternate.startCentimetres,
                data.alternate.startCentimetres + data.lengthCentimetres];
        case 'tape':
            return [0, data.lengthCentimetres, data.scaleLengthCentimetres, data.alternate.slackCentimetres + data.lengthCentimetres];
        case 'digital-clock':
            return [...data.eventMinutes, ...data.valid, ...data.alternate]
                .flatMap(minutes => [Math.floor(minutes / 60), minutes % 60]);
        case 'digital-scale':
            return [data.valid.emptyGrams, data.valid.loadedGrams, data.alternate.emptyGrams, data.alternate.loadedGrams];
        case 'measuring-jug':
            return [0, data.capacityLitres, data.fillLitres, data.alternate.sightlineMarkLitres];
    }
}

it.each([
    ['ruler', 20, 0], ['tape', 100, 0], ['digital-clock', 100, 5], ['digital-scale', 1000, 0], ['measuring-jug', 10, 0]
] as const)('proves range, zero and nonnegative claims for the displayed %s quantities',
    (instrument, upper, lower) => {
        const range = createCanonicalNumericRange(upper, lower);
        for (let seed = 0; seed < 100; seed++) {
            setSeed(seed);
            const {data} = generator.generate({instrument});
            const quantities = projectedQuantities(data);
            expect(quantities.every(quantity => Number.isSafeInteger(quantity) && quantity >= 0)).toBe(true);
            expect(quantities.includes(0)).toBe(instrument !== 'digital-clock');
            expect(hasCanonicalRangeWitness(quantities, range)).toBe(true);
        }
    });
