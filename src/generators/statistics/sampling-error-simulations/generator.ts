import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SamplingErrorProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {frequencyCounts} from '../inference-simulation-helpers.ts';
import {
    SamplingErrorSimulationsGeneratorSchema,
    type SamplingErrorSimulationsGeneratorConfig as Config
} from './spec.ts';

const generatorId = 'sampling-error-simulations';
export class SamplingErrorSimulationsGenerator implements ProblemGenerator<SamplingErrorProblem, Config> {
    type = 'statistics' as const;
    schema = SamplingErrorSimulationsGeneratorSchema;
    generate(config: Config): ProblemStub<SamplingErrorProblem> {
        validateConfigFields(generatorId, config, ['statistic']);
        const statistic = config.statistic;
        if (statistic !== 'mean' && statistic !== 'proportion')
            throw new GeneratorValidationError(generatorId, 'Choose a survey statistic.');
        const sampleSize = pick([8, 16]),
            highProbability = pick([0.25, 0.5, 0.75]);
        const outcomes: readonly [number, number] =
            statistic === 'mean'
                ? pick([
                      [10, 18],
                      [12, 20],
                      [8, 16]
                  ] as const)
                : [0, 1];
        const [low, high] = outcomes,
            parameter = (low + (high - low) * highProbability) * sampleSize;
        const sample = () =>
            Array.from({length: sampleSize}, () => (random() < highProbability ? high : low)).reduce((a, b) => a + b, 0);
        const surveyEstimate = sample(),
            simulatedEstimates = Array.from({length: 80}, sample);
        const errors = simulatedEstimates.map(value => Math.abs(value - parameter)).sort((a, b) => a - b);
        const coveragePercent = pick([80, 90, 95]),
            requiredCount = Math.ceil((errors.length * coveragePercent) / 100);
        const radius = errors[requiredCount - 1]!,
            covered = errors.filter(value => value <= radius).length;
        return {
            data: {
                kind: 'sampling-error-simulations',
                statistic,
                sampleSize,
                outcomes,
                highProbability,
                parameter,
                surveyEstimate,
                simulatedEstimates,
                estimateCounts: frequencyCounts(simulatedEstimates).map(([estimate, count]) => ({estimate, count})),
                errorCounts: frequencyCounts(errors).map(([error, count]) => ({error, count})),
                coveragePercent,
                requiredCount,
                radius,
                belowRadius: errors.filter(value => value < radius).length,
                covered,
                interval: [
                    Math.max(low * sampleSize, surveyEstimate - radius),
                    Math.min(high * sampleSize, surveyEstimate + radius)
                ],
                precisionClaim: pick(['model-coverage', 'guaranteed'] as const)
            }
        };
    }
}
export default new SamplingErrorSimulationsGenerator();
