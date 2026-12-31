import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RationalBinaryCalculationProblem} from '../../../types/problems.ts';
import {binaryFrames, buildBinary, drawCalculationFrame, metricContexts} from '../rational-calculation-domain.ts';
import {buildAdditionWithZeroReference, proposals} from './review-domain.ts';
import {RationalProblemCalculationsGeneratorSchema, type RationalProblemCalculationsGeneratorConfig} from './spec.ts';

const generatorId = 'rational-problem-calculations';

export class RationalProblemCalculationsGenerator implements ProblemGenerator<
    RationalBinaryCalculationProblem, RationalProblemCalculationsGeneratorConfig
> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RationalProblemCalculationsGeneratorSchema;

    generate(config: RationalProblemCalculationsGeneratorConfig): ProblemStub<RationalBinaryCalculationProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const {profile} = config;
        switch (profile) {
            case 'addition-with-zero-reference': return {data: buildAdditionWithZeroReference(
                drawCalculationFrame(binaryFrames.addition), drawCalculationFrame(metricContexts), drawCalculationFrame(proposals)
            )};
            case 'addition':
            case 'subtraction':
            case 'multiplication':
            case 'decimal-by-integer':
            case 'integer-by-decimal':
            case 'decimal-by-decimal':
            case 'fraction-over-integer':
            case 'integer-over-fraction':
            case 'fraction-over-fraction': return {data: buildBinary(profile, drawCalculationFrame(binaryFrames[profile]), drawCalculationFrame(metricContexts))};
            default: throw new GeneratorValidationError(generatorId, 'Choose a supported rational calculation profile.');
        }
    }
}
