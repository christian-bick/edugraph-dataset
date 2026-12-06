import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isBivariateModelObservationProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {BivariateMeasurementsGenerator} from './generator.ts';

it('generates checked mathematical evidence in every profile', () => {
    const generator = new BivariateMeasurementsGenerator();
    for (const profile of ['paired', 'linear-model', 'prediction', 'parameters'] as const) {
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            expect(isBivariateModelObservationProblem(data)).toBe(true);
            expect(data.observations.length).toBeGreaterThanOrEqual(8);
            expect(data.observations.length).toBeLessThanOrEqual(profile === 'paired' ? 9 : 8);
            expect(data.residuals.some(residual => residual.difference > 0)).toBe(true);
            expect(data.residuals.some(residual => residual.difference < 0)).toBe(true);
            expect(data.prediction.output).toBe(data.model.slope * data.prediction.input + data.model.intercept);
            expect(isBivariateModelObservationProblem({...data, prediction: {...data.prediction, output: 1000}})).toBe(false);
        }
    }
});

it('rejects missing and unrecognized profiles', () => {
    const generator = new BivariateMeasurementsGenerator();
    expect(() => generator.generate({})).toThrow('profile');
    expect(() => generator.generate({profile: 'unsupported'} as never)).toThrow('profile');
});
