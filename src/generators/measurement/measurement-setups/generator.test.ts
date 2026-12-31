import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isMeasurementSetupProblem} from '../../../types/problem-guards/measurement-setup.ts';
import {MeasurementSetupsGenerator} from './generator.ts';

const generator = new MeasurementSetupsGenerator();

it.each(['ruler', 'tape', 'digital-clock', 'digital-scale', 'measuring-jug'] as const)(
    'generates and deterministically replays %s setup evidence', instrument => {
        const witnesses = new Set<string>();
        const alternates = new Set<string>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const first = generator.generate({instrument});
            setSeed(seed);
            expect(generator.generate({instrument})).toEqual(first);
            expect(first.data.instrument).toBe(instrument);
            expect(isMeasurementSetupProblem(first.data)).toBe(true);
            witnesses.add(JSON.stringify(first.data));
            switch (first.data.instrument) {
                case 'ruler':
                    expect(first.data.alternate.startCentimetres).toBeGreaterThan(0);
                    break;
                case 'tape':
                    expect(first.data.alternate.slackCentimetres).toBeGreaterThan(0);
                    break;
                case 'digital-clock':
                    alternates.add(first.data.alternate[0] !== first.data.valid[0] ? 'early' : 'late');
                    break;
                case 'digital-scale':
                    expect(first.data.alternate.loadedGrams - first.data.valid.loadedGrams).toBe(first.data.containerGrams);
                    break;
                case 'measuring-jug':
                    alternates.add(first.data.alternate.sightlineMarkLitres < first.data.fillLitres ? 'low' : 'high');
                    break;
            }
        }
        expect(witnesses.size).toBeGreaterThan(10);
        if (instrument === 'digital-clock' || instrument === 'measuring-jug') expect(alternates.size).toBe(2);
    });

it('requires a supported instrument profile', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({instrument: 'protractor' as 'ruler'})).toThrow(GeneratorValidationError);
});
