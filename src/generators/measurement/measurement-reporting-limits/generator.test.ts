import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isMeasurementReportingLimit} from '../../../types/problem-guards/measurement-reporting.ts';
import {MeasurementReportingLimitsGenerator} from './generator.ts';

const generator = new MeasurementReportingLimitsGenerator();

it.each([2, 3] as const)('draws positive measurements and distinct choices for readings with %s decimal places', readingPlaces => {
    const observed = new Set<string>();
    for (let seed = 0; seed < 180; seed++) {
        setSeed(seed);
        const range = ([5, 10, 20, 100] as const)[seed % 4]!;
        const {data} = generator.generate({readingPlaces, range});
        const {reading, report, candidates, uncertainty} = data;
        const value = reading.coefficient / 10 ** reading.places;
        expect([5, 10, 20, 100].find(upper => value <= upper)).toBe(range);
        expect(data.unit).toBe(value < 12 ? 'kg' : '°C');
        observed.add([data.unit, report.places, report === candidates.upper ? 'upper' : 'lower'].join('/'));
        expect(isMeasurementReportingLimit(data)).toBe(true);
        expect(reading.places).toBe(readingPlaces);
        expect([reading, report, uncertainty, ...Object.values(candidates)].every(value => value.coefficient > 0)).toBe(true);
        expect([0, 5]).not.toContain(reading.coefficient % 10);
        expect(report.coefficient).toBe(Math.round(reading.coefficient / 10));
        expect(candidates.coarser.coefficient).toBe(Math.round(reading.coefficient / 100));
        expect(candidates.finer.coefficient).not.toBe(reading.coefficient);
        expect(report.places).toBe(uncertainty.places);
        expect(new Set(Object.values(candidates).map(c => JSON.stringify([c.coefficient, c.places]))).size).toBe(4);
        setSeed(seed);
        expect(generator.generate({readingPlaces, range}).data).toEqual(data);
    }
    expect(observed.size).toBe(4);
});

it.each([null, {}, {readingPlaces: 4}])('rejects a missing or invalid precision configuration', invalid => {
    expect(() => generator.generate(invalid as never)).toThrow('measurement-reporting-limits');
});
