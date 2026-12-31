import {validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {StandardMultiplicationProblem} from '../../../types/problems.ts';
import {buildStandardMultiplicationProblem} from '../standard-multiplication-work.ts';
import {
    StandardAlgorithmMultiplicationGeneratorConfig,
    StandardAlgorithmMultiplicationGeneratorSchema
} from './spec.ts';
import {sampleStandardMultiplicationFactors} from './domain.ts';

export {buildStandardMultiplicationProblem};

export class StandardAlgorithmMultiplicationGenerator implements ProblemGenerator<
    StandardMultiplicationProblem,
    StandardAlgorithmMultiplicationGeneratorConfig
> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = StandardAlgorithmMultiplicationGeneratorSchema;

    generate(
        config: StandardAlgorithmMultiplicationGeneratorConfig
    ): ProblemStub<StandardMultiplicationProblem> {
        validateConfigFields('standard-algorithm-multiplication', config, ['range']);
        const [multiplicand, multiplier] = sampleStandardMultiplicationFactors(config.range!);
        return {data: buildStandardMultiplicationProblem(multiplicand, multiplier)};
    }
}
