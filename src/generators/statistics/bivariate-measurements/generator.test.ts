import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isBivariateMeasurementsProblem} from '../../../types/problem-guards/grade-08-functions-statistics.ts';
import {BivariateMeasurementsGenerator} from './generator.ts';

it('generates checked mathematical evidence in every profile', () => {
    const generator = new BivariateMeasurementsGenerator();
    for (const profile of ['paired', 'linear-model', 'prediction', 'parameters'] as const) {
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

it('draws balanced small residuals and large gaps on either side of a biased line', () => {
    const generator = new BivariateMeasurementsGenerator();
    const verdicts = new Set<string>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile: 'residuals'});
        if (data.profile !== 'residuals') throw new Error('Expected fit-assessment data.');
        expect(isBivariateMeasurementsProblem(data)).toBe(true);
        const {above, below, largestGap} = data.fitEvidence;
        if (above === 0 || below === 0) {
            expect(above + below).toBe(8);
            expect(largestGap).toBeGreaterThanOrEqual(7);
            verdicts.add(above === 0 ? 'overpredicts' : 'underpredicts');
        } else {
            expect(largestGap).toBeLessThanOrEqual(2);
            verdicts.add('close');
        }
        expect(isBivariateMeasurementsProblem({...data, fitEvidence: {...data.fitEvidence, largestGap: 0}})).toBe(false);
    }
    expect(verdicts).toEqual(new Set(['close', 'overpredicts', 'underpredicts']));
});

it('draws varied contexts with a detached point, curved decrease, and clusters with no overall directional trend', () => {
    const generator = new BivariateMeasurementsGenerator();
    const contexts = new Set<string>(), outlierGaps = new Set<number>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile: 'qualitative-association'});
        expect(isBivariateMeasurementsProblem(data)).toBe(true);
        if (data.profile !== 'qualitative-association') throw new Error('Expected qualitative association data.');
        const [linear, curved, clustered] = data.cases;
        const ordinary = linear.points.filter(point => point !== linear.outlier);
        contexts.add(data.input.name);
        const outlierGap = linear.outlier.y - (linear.intercept + linear.slope * linear.outlier.x);
        outlierGaps.add(outlierGap);
        expect(outlierGap).toBeGreaterThanOrEqual(9);
        expect(ordinary.every(({x, y}) => Math.abs(y - (linear.slope * x + linear.intercept)) <= 1)).toBe(true);
        const changes = curved.points.slice(1).map((right, index) => right.y - curved.points[index]!.y);
        expect(changes.every((change, index) => change < 0 && (index === 0 || change > changes[index - 1]!))).toBe(true);
        expect(clustered.first.map(point => point.y)).toEqual(clustered.second.map(point => point.y));
        const sumX = clustered.points.reduce((sum, point) => sum + point.x, 0);
        const sumY = clustered.points.reduce((sum, point) => sum + point.y, 0);
        const sumXY = clustered.points.reduce((sum, point) => sum + point.x * point.y, 0);
        expect(clustered.points.length * sumXY - sumX * sumY).toBe(0);
        expect(isBivariateMeasurementsProblem({...data, cases: [{...linear, outlier: ordinary[0]}, curved, clustered]})).toBe(false);
    }
    expect(contexts.size).toBe(3);
    expect(outlierGaps.size).toBeGreaterThan(5);
});

it('rejects missing and unrecognized profiles', () => {
    const generator = new BivariateMeasurementsGenerator();
    expect(() => generator.generate({})).toThrow('profile');
    expect(() => generator.generate({profile: 'unsupported'} as never)).toThrow('profile');
});
