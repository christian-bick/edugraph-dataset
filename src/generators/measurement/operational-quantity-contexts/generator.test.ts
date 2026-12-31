import {describe, expect, it} from 'vitest';
import {transitProfiles} from './domain.ts';
import {setSeed} from '../../../lib/random.ts';
import {isOperationalQuantityContext} from '../../../types/problem-guards/operational-quantity.ts';
import {OperationalQuantityContextsGenerator} from './generator.ts';

const generator = new OperationalQuantityContextsGenerator();
const profiles = ['boarding-count', 'seat-occupancy', 'standing-density'] as const;

describe('observations for a reproducible transit measure', () => {
    it.each(profiles)('draws exact %s observations and replays them from a seed', kind => {
        const stations = new Set<string>();
        const results = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            const options = transitProfiles.map((p, index) => ({...p, index})).filter(p => p.kind === kind);
            const measure = options[seed % options.length]!.index;
            setSeed(seed);
            const {data} = generator.generate({measure});
            expect(isOperationalQuantityContext(data)).toBe(true);
            expect(data.kind).toBe(kind);
            expect(data.windowEndMinute - data.windowStartMinute).toBe(15);
            expect(data.service).toBe('weekday-eastbound');
            stations.add(data.station);
            switch (data.kind) {
                case 'boarding-count':
                    expect(data.observation).toBe('doors-open-to-close');
                    expect(data.passengerEntries).toBe(data.rearDoorEntries + data.frontDoorEntries);
                    results.add(data.passengerEntries);
                    break;
                case 'seat-occupancy':
                    expect(data.observation).toBe('doors-close');
                    expect(data.usableSeats).toBeGreaterThan(data.occupiedSeats);
                    expect(data.occupiedSeats * data.occupancy.denominator).toBe(data.usableSeats * data.occupancy.numerator);
                    results.add(data.occupancy.numerator / data.occupancy.denominator);
                    break;
                case 'standing-density':
                    expect(data.observation).toBe('doors-close');
                    expect(data.areaSquareMetres).toBe(data.zoneLengthMetres * data.zoneWidthMetres);
                    expect(data.standingInZone).toBe(data.areaSquareMetres * data.passengersPerSquareMetre);
                    results.add(data.passengersPerSquareMetre);
                    break;
            }
            setSeed(seed);
            expect(generator.generate({measure}).data).toEqual(data);
        }
        expect(stations.size).toBeGreaterThan(1);
        expect(results.size).toBeGreaterThan(1);
    });

    it('requires a supported measure profile', () => {
        expect(() => generator.generate({})).toThrow('measure');
        expect(() => generator.generate({measure: 'unknown'} as never)).toThrow('Unknown operational measure');
    });
});
