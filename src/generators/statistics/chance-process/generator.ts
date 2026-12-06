import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {modelAgreementRunSize, modelDiscrepancyRunSize} from '../../../types/problem-guards/chance-process.ts';
import type {ChanceModelFrequencyProblem} from '../../../types/problems.ts';
import {modelAndFrequencies, sampleOutcomes, validationWeights} from '../chance-frequency-domain.ts';
import {colorOffsets, drawChanceOption, likelihoodWeights} from '../chance-process-domain.ts';
import {ChanceProcessGeneratorSchema, type ChanceProcessGeneratorConfig} from './spec.ts';

const generatorId = 'chance-process';

/** Select contrasting classroom records without using a cutoff as a test of statistical significance. */
function comparedSample(weights: readonly number[], changed: boolean, runSize: number): number[] | null {
    for (let attempt = 0; attempt < 32; attempt++) {
        const outcomes = sampleOutcomes(weights, runSize);
        const counts = weights.map((_, index) => outcomes.filter(outcome => outcome === index).length);
        if (changed ? counts[0]! >= 14 : counts.every((count, index) => Math.abs(count - runSize * weights[index]! / 20) <= 3)) return outcomes;
    }
    return null;
}

export class ChanceProcessGenerator implements ProblemGenerator<ChanceModelFrequencyProblem, ChanceProcessGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = ChanceProcessGeneratorSchema;

    generate(config: ChanceProcessGeneratorConfig): ProblemStub<ChanceModelFrequencyProblem> | null {
        validateConfigFields(generatorId, config, ['profile']);
        if (config.profile !== 'model-and-frequencies') {
            throw new GeneratorValidationError(generatorId, 'Choose the assigned model and frequency evidence profile.');
        }
        const weights = drawChanceOption(likelihoodWeights);
        const offset = drawChanceOption(colorOffsets);
        const shifted = random() < 0.5;
        const calibration = sampleOutcomes(weights, 30);
        const validation = comparedSample(validationWeights(weights, shifted), shifted, modelAgreementRunSize);
        if (!validation) return null;
        const discrepancy = comparedSample(validationWeights(weights, true), true, modelDiscrepancyRunSize);
        return discrepancy ? {data: modelAndFrequencies(weights, offset, shifted, calibration, validation, drawChanceOption([120, 240, 600]), discrepancy)} : null;
    }
}
