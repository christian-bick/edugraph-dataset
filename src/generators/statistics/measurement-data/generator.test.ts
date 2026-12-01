import {describe, expect, it} from 'vitest';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {finalizeAnnotationLabels} from '../../../lib/final-annotations.ts';
import {makeEighthUnitObservations, makeHalfUnitObservations, makeWholeUnitObservations} from '../measurement-data-helpers.ts';
import {measurementDataNumberLabels} from '../measurement-number-claims.ts';
import {measurementDataProfiles} from './profiles.ts';
import {MeasurementDataGenerator} from './generator.ts';

const generator = new MeasurementDataGenerator();
describe('measurement data complete numeric profiles', () => {
    it.each(measurementDataProfiles)('constrains every draw for $profile.id', ({profile, labels}) => {
        const frames = profile.kind === 'integer' ? [false] : profile.kind === 'fraction'
            ? [profile.subdivisions === 8] : [false, true];
        for (const unitScale of ['cm', 'in'] as const) for (const useSingleFrame of frames) for (let seed = 0; seed < 80; seed++) {
            const config = {numberProfile: profile, unitScale, useSingleFrame};
            setSeed(seed);
            const data = generator.generate(config).data;
            const values = data.observations.map(({value}) => value);
            expect(data).toMatchObject({unit: unitScale, subdivisions: profile.subdivisions});
            expect(data.observations).toHaveLength(6);
            expect(new Set(data.observations.map(({object}) => object)).size).toBe(6);
            expect(values.every(value => Number.isInteger(value * profile.subdivisions))).toBe(true);
            expect(values.some(Number.isInteger)).toBe(profile.hasWholeMeasurements);
            expect(measurementDataNumberLabels(data)).toEqual(finalizeAnnotationLabels(labels));
            const minimum = profile.subdivisions === 8 ? 1 : 2;
            const maximum = profile.subdivisions === 1 ? 10 : profile.subdivisions === 8 ? 4 : 8;
            expect(values.every(value => value >= minimum && value <= maximum)).toBe(true);
            if (profile.subdivisions > 1) expect(values.some(value => value * profile.subdivisions % 2 === 1)).toBe(true);
            setSeed(seed);
            expect(generator.generate(config).data).toEqual(data);
        }
    });
    it('preserves unconditioned native integer, half and eighth draws and continuation', () => {
        for (const {profile} of measurementDataProfiles.filter(entry => entry.profile.subdivisions !== 4)) {
            const sample = profile.subdivisions === 1 ? makeWholeUnitObservations
                : profile.subdivisions === 2 ? makeHalfUnitObservations : makeEighthUnitObservations;
            for (let seed = 0; seed < 20; seed++) {
                setSeed(seed); const observations = sample(), state = getRandomState();
                setSeed(seed); const data = generator.generate({numberProfile: profile, unitScale: 'cm',
                    useSingleFrame: profile.kind === 'fraction'}).data;
                expect(data.observations).toEqual(observations); expect(getRandomState()).toBe(state);
            }
        }
    });
    it('rejects missing profiles, forged profile fields and incompatible frame contexts', () => {
        const numberProfile = measurementDataProfiles[0]!.profile;
        const valid = {numberProfile, unitScale: 'cm', useSingleFrame: false} as const;
        for (const config of [{}, null, {...valid, numberProfile: {id: 'missing'}},
            {...valid, numberProfile: {...numberProfile, hasWholeMeasurements: false}},
            {...valid, useSingleFrame: true}, {...valid, unitScale: 'm'}, {...valid, useSingleFrame: 'yes'}]) {
            expect(() => generator.generate(config as never)).toThrow();
        }
    });
});
