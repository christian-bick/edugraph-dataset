import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ChanceLikelihoodOrderProblem} from '../../../types/problems.ts';
import {colorOffsets, drawChanceOption, orderLikelihood, orderWeights} from '../chance-process-domain.ts';
import {ChanceEventOrderGeneratorSchema, type ChanceEventOrderGeneratorConfig} from './spec.ts';

function shuffledIndices(size: number): number[] {
    const order = Array.from({length: size}, (_, index) => index);
    for (let index = order.length - 1; index > 0; index--) {
        const other = Math.floor(random() * (index + 1));
        [order[index], order[other]] = [order[other]!, order[index]!];
    }
    return order;
}

const generatorId = 'chance-event-order';

export class ChanceEventOrderGenerator implements ProblemGenerator<ChanceLikelihoodOrderProblem, ChanceEventOrderGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = ChanceEventOrderGeneratorSchema;

    generate(config: ChanceEventOrderGeneratorConfig): ProblemStub<ChanceLikelihoodOrderProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        if (config.profile !== 'order-likelihood') throw new GeneratorValidationError(generatorId, 'Choose the event likelihood ordering profile.');
        const weights = drawChanceOption(orderWeights);
        return {data: orderLikelihood(weights, drawChanceOption(colorOffsets), shuffledIndices(weights.length))};
    }
}
