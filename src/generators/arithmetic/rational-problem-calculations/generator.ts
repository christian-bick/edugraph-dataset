import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RationalProblemCalculationProblem} from '../../../types/problems.ts';
import {binaryFrames, buildBinary, buildEstimate, buildForm, buildTool, estimateFrames, formFrames, metricContexts, toolFrames} from './domain.ts';
import {RationalProblemCalculationsGeneratorSchema, type RationalProblemCalculationsGeneratorConfig} from './spec.ts';

const generatorId = 'rational-problem-calculations';
const draw = <Value>(values: readonly Value[]): Value => values[Math.floor(random() * values.length)]!;

export class RationalProblemCalculationsGenerator implements ProblemGenerator<
    RationalProblemCalculationProblem, RationalProblemCalculationsGeneratorConfig
> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RationalProblemCalculationsGeneratorSchema;

    generate(config: RationalProblemCalculationsGeneratorConfig): ProblemStub<RationalProblemCalculationProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const {profile} = config;
        switch (profile) {
            case 'decimal-form': return {data: buildForm('decimal', draw(formFrames.decimal))};
            case 'percentage-form': return {data: buildForm('percentage', draw(formFrames.percentage))};
            case 'tool': return {data: buildTool(draw(toolFrames))};
            case 'estimate': return {data: buildEstimate(draw(estimateFrames), random() < 0.5)};
            case 'addition':
            case 'subtraction':
            case 'multiplication':
            case 'division':
            case 'fraction-over-integer':
            case 'integer-over-fraction':
            case 'fraction-over-fraction': return {data: buildBinary(profile, draw(binaryFrames[profile]), draw(metricContexts))};
            default: throw new GeneratorValidationError(generatorId, 'Choose a supported rational calculation profile.');
        }
    }
}
