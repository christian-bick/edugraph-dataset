import {random} from '../../lib/random.ts';
import type {BivariateModelObservationProblem, BivariateResidualAssessmentProblem} from '../../types/problems.ts';
import {affineRule, summarizeBivariateFit} from '../../types/problem-guards/functions-and-bivariate-statistics.ts';

const randomInt = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));

const frames = [
    {input: {name: 'Sunlight per day', unit: 'h'}, output: {name: 'Plant height', unit: 'cm'}, slope: 3, intercept: 8},
    {input: {name: 'Time after pouring', unit: 'min'}, output: {name: 'Water temperature', unit: '°C'}, slope: -3, intercept: 45},
    {input: {name: 'Study time per week', unit: 'h'}, output: {name: 'Quiz score', unit: 'points'}, slope: 3, intercept: 52}
] as const;

type ModelProfile = BivariateModelObservationProblem['profile'];

export function drawBivariateMeasurement(profile: ModelProfile): BivariateModelObservationProblem;
export function drawBivariateMeasurement(profile: 'residuals'): BivariateResidualAssessmentProblem;
export function drawBivariateMeasurement(profile: ModelProfile | 'residuals'):
    BivariateModelObservationProblem | BivariateResidualAssessmentProblem {
    const context = frames[randomInt(0, frames.length - 1)]!;
    const slope = context.slope + randomInt(-1, 1) / 2;
    const intercept = context.intercept + randomInt(0, 4);
    const inputs = [1, 2, 3, 4, 5, 6, 7, 8];
    const fitOffset = profile === 'residuals' && randomInt(0, 1) === 1
        ? randomInt(7, 11) * (randomInt(0, 1) === 0 ? -1 : 1)
        : 0;
    const model = affineRule(slope, intercept + fitOffset, inputs);
    const scatter = randomInt(0, 1) ? 1 : 2;
    const variation = randomInt(0, 1) === 1 ? 1 : -1;
    const residualPattern = profile === 'residuals'
        ? [variation, 0, -variation, 0, randomInt(-1, 1), -variation, variation, randomInt(-1, 1)]
        : [0, 1, -1, 0, 0, -1, 1, 0];
    const residuals = model.points.map((prediction, index) => {
        const difference = scatter * variation * residualPattern[index]! - fitOffset;
        return {point: {x: prediction.x, y: prediction.y + difference}, predicted: prediction.y, difference};
    });
    const curvedComparison = inputs.map(x => ({x, y: intercept + (x - 4.5) ** 2 * 2}));
    const predictionInput = randomInt(2, 6) + 0.5;
    const observations = residuals.map(record => record.point);
    if (profile === 'paired' && randomInt(0, 1) === 1) {
        const index = randomInt(0, observations.length - 1);
        observations.splice(index, 0, observations[index]!);
    }
    const data = {
        kind: 'bivariate-measurements' as const, input: context.input, output: context.output,
        observations, curvedComparison, model, residuals,
        prediction: {input: predictionInput, output: slope * predictionInput + model.intercept}
    };
    return profile === 'residuals'
        ? {...data, profile, fitEvidence: summarizeBivariateFit(residuals.map(record => record.difference))}
        : {...data, profile};
}
