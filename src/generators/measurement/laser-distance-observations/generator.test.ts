import {expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {setSeed} from '../../../lib/random.ts';
import {isLaserDistanceObservationProblem, laserDisplayStepMm} from '../../../types/problem-guards/laser-distance-observation.ts';
import {LaserDistanceObservationsGenerator} from './generator.ts';

it('draws exact readings from both references and keeps both precisions and trailing-zero cases', () => {
    const generator = new LaserDistanceObservationsGenerator();
    const cases = new Set<string>();
    const zeroCases = new Set<string>();
    const signatures = new Set<string>();
    const range = createCanonicalNumericRange(10);
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        const actual = data.lensToTargetMm + (data.referencePoint === 'rear' ? data.bodyLengthMm : 0);
        const displayStep = laserDisplayStepMm(data.reading.decimalPlaces);
        expect(isLaserDistanceObservationProblem(data)).toBe(true);
        expect(data.reading.millimetres % displayStep).toBe(0);
        expect(Math.abs(actual - data.reading.millimetres)).toBeLessThan(displayStep / 2);
        expect(hasCanonicalRangeWitness([data.reading.millimetres / 1000, displayStep / 1000], range)).toBe(true);
        const presentation = `${data.referencePoint}:${data.reading.decimalPlaces}`;
        cases.add(presentation);
        if (data.reading.millimetres % (10 * displayStep) === 0) zeroCases.add(presentation);
        signatures.add(JSON.stringify(data));
        setSeed(seed);
        expect(generator.generate().data).toEqual(data);
    }
    expect(cases).toEqual(new Set(['front:2', 'front:3', 'rear:2', 'rear:3']));
    expect(zeroCases).toEqual(cases);
    expect(signatures.size).toBeGreaterThan(80);
});
