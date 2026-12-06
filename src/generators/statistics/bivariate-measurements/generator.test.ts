import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isBivariateMeasurementsProblem} from '../../../types/problem-guards/grade-08-functions-statistics.ts';
import {BivariateMeasurementsGenerator} from './generator.ts';

it('generates checked mathematical evidence in every profile', () => {
    const generator = new BivariateMeasurementsGenerator();
    for (const profile of ['paired', 'linear-model', 'residuals', 'prediction', 'parameters'] as const) {
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            expect(isBivariateMeasurementsProblem(data)).toBe(true);
            if (data.profile === 'qualitative-association') throw new Error('Expected numerical model evidence.');
            expect(data.observations.length).toBeGreaterThanOrEqual(8);
            expect(data.observations.length).toBeLessThanOrEqual(profile === 'paired' ? 9 : 8);
            expect(data.residuals.some(residual => residual.difference > 0)).toBe(true);
            expect(data.residuals.some(residual => residual.difference < 0)).toBe(true);
            expect(data.prediction.output).toBe(data.model.slope * data.prediction.input + data.model.intercept);
            expect(isBivariateMeasurementsProblem({...data, prediction: {...data.prediction, output: 1000}})).toBe(false);
        }
    }
});

it('draws paired observations with a detached point, curved decrease, and two clusters with the same output range', () => {
    const generator = new BivariateMeasurementsGenerator();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile: 'qualitative-association'});
        expect(isBivariateMeasurementsProblem(data)).toBe(true);
        if (data.profile !== 'qualitative-association') throw new Error('Expected qualitative association data.');
        const [linear, curved, clustered] = data.cases;
        const ordinary = linear.points.filter(point => point !== linear.outlier);
        expect(linear.outlier.y - (linear.intercept + linear.slope * linear.outlier.x)).toBeGreaterThan(10);
        expect(ordinary.every(({x, y}) => Math.abs(y - (linear.slope * x + linear.intercept)) <= 1)).toBe(true);
        const changes = curved.points.slice(1).map((right, index) => right.y - curved.points[index]!.y);
        expect(changes.every((change, index) => change < 0 && (index === 0 || change > changes[index - 1]!))).toBe(true);
        expect(clustered.first.map(point => point.y)).toEqual(clustered.second.map(point => point.y));
        expect(isBivariateMeasurementsProblem({...data, cases: [{...linear, outlier: ordinary[0]}, curved, clustered]})).toBe(false);
    }
});

it('rejects missing and unrecognized profiles', () => {
    const generator = new BivariateMeasurementsGenerator();
    expect(() => generator.generate({})).toThrow('profile');
    expect(() => generator.generate({profile: 'unsupported'} as never)).toThrow('profile');
});
