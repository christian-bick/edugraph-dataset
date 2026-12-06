import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ChanceFrequencyEstimateProblem} from '../../../types/problems.ts';
import {cubeEvents, estimateObserved, estimateSimulated, sampleOutcomes} from '../chance-frequency-domain.ts';
import {drawChanceOption} from '../chance-process-domain.ts';
import {ChanceFrequencyEstimateGeneratorSchema, type ChanceFrequencyEstimateGeneratorConfig} from './spec.ts';

const batchTotals = [24, 27, 30];
const observedWeights = [[2, 1, 2, 1, 2, 2], [1, 2, 1, 2, 1, 3], [3, 2, 1, 1, 1, 2]] as const;

function uniformCubeDigits(goal: number): number[] | null {
    const digits: number[] = [];
    let completed = 0;
    for (let index = 0; index < 60 && completed < goal; index++) {
        const digit = Math.floor(random() * 10);
        digits.push(digit);
        if (digit < 6) completed++;
    }
    return completed === goal ? digits : null;
}

const generatorId = 'chance-frequency-estimate';

export class ChanceFrequencyEstimateGenerator implements ProblemGenerator<ChanceFrequencyEstimateProblem, ChanceFrequencyEstimateGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = ChanceFrequencyEstimateGeneratorSchema;

    generate(config: ChanceFrequencyEstimateGeneratorConfig): ProblemStub<ChanceFrequencyEstimateProblem> | null {
        validateConfigFields(generatorId, config, ['profile']);
        switch (config.profile) {
            case 'estimate-observed': return {data: estimateObserved(drawChanceOption(cubeEvents), sampleOutcomes(drawChanceOption(observedWeights), drawChanceOption(batchTotals)))};
            case 'estimate-simulated': {
                const event = drawChanceOption(cubeEvents);
                const digits = uniformCubeDigits(drawChanceOption(batchTotals));
                return digits ? {data: estimateSimulated(event, digits)} : null;
            }
            default: throw new GeneratorValidationError(generatorId, 'Choose observed or simulated trial evidence.');
        }
    }
}
