import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isQualitativeBivariateMeasurementProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {BivariateQualitativeAssociationGenerator} from './generator.ts';

it('draws varied contexts with a detached point, curved decrease, and clusters with no overall directional trend', () => {
    const generator = new BivariateQualitativeAssociationGenerator();
    const contexts = new Set<string>(), outlierGaps = new Set<number>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        expect(isQualitativeBivariateMeasurementProblem(data)).toBe(true);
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
        expect(isQualitativeBivariateMeasurementProblem({...data, cases: [{...linear, outlier: ordinary[0]}, curved, clustered]})).toBe(false);
    }
    expect(contexts.size).toBe(3);
    expect(outlierGaps.size).toBeGreaterThan(5);
});
