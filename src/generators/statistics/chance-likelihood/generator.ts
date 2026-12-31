import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ChanceLikelihoodInterpretationProblem} from '../../../types/problems.ts';
import {colorOffsets, drawChanceOption, interpretLikelihood, likelihoods, likelihoodWeights} from '../chance-process-domain.ts';
import {ChanceLikelihoodGeneratorSchema, type ChanceLikelihoodGeneratorConfig} from './spec.ts';
import {vocabularyAbsentOffsets, vocabularyLikelihood, vocabularyPossiblePairs} from './vocabulary-domain.ts';

const generatorId = 'chance-likelihood';

export class ChanceLikelihoodGenerator implements ProblemGenerator<ChanceLikelihoodInterpretationProblem, ChanceLikelihoodGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = ChanceLikelihoodGeneratorSchema;

    generate(config: ChanceLikelihoodGeneratorConfig): ProblemStub<ChanceLikelihoodInterpretationProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        if (config.profile === 'same-spinner-subsets') {
            return {data: vocabularyLikelihood(
                drawChanceOption(colorOffsets), drawChanceOption(vocabularyPossiblePairs), drawChanceOption(vocabularyAbsentOffsets)
            )};
        }
        if (config.profile !== 'interpret-likelihood') throw new GeneratorValidationError(generatorId, 'Choose the assigned chance interpretation profile.');
        return {data: interpretLikelihood(drawChanceOption(likelihoodWeights), drawChanceOption(colorOffsets), drawChanceOption(likelihoods))};
    }
}
