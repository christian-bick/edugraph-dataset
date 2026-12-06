import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RationalToolCalculationProblem} from '../../../types/problems.ts';
import {buildCalculatorTool, buildTool, calculatorFrames, drawCalculationFrame, toolFrames} from '../rational-calculation-domain.ts';
import {RationalToolCalculationsGeneratorSchema, type RationalToolCalculationsGeneratorConfig} from './spec.ts';

const generatorId = 'rational-tool-calculations';

export class RationalToolCalculationsGenerator implements ProblemGenerator<RationalToolCalculationProblem, RationalToolCalculationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RationalToolCalculationsGeneratorSchema;

    generate(config: RationalToolCalculationsGeneratorConfig): ProblemStub<RationalToolCalculationProblem> {
        validateConfigFields(generatorId, config, ['arity']);
        if (config.arity === 'three') return {data: buildTool(drawCalculationFrame(toolFrames))};
        if (config.arity === 'four') return {data: buildCalculatorTool(drawCalculationFrame(calculatorFrames))};
        throw new GeneratorValidationError(generatorId, 'Choose a supported number of operands.');
    }
}
