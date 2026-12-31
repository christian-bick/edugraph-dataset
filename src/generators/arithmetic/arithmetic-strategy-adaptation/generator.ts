import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {buildArithmeticAdaptiveStrategy} from '../../../types/problem-guards/arithmetic-adaptive-strategy.ts';
import type {ArithmeticAdaptiveStrategyProblem} from '../../../types/problems.ts';
import {arithmeticAdaptations} from './domain.ts';
import {type ArithmeticStrategyAdaptationGeneratorConfig, ArithmeticStrategyAdaptationGeneratorSchema, spec} from './spec.ts';

const generatorId = 'arithmetic-strategy-adaptation';

export class ArithmeticStrategyAdaptationGenerator implements ProblemGenerator<ArithmeticAdaptiveStrategyProblem, ArithmeticStrategyAdaptationGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = ArithmeticStrategyAdaptationGeneratorSchema;
    readonly spec = spec;

    generate(config: ArithmeticStrategyAdaptationGeneratorConfig): ProblemStub<ArithmeticAdaptiveStrategyProblem> {
        validateConfigFields(generatorId, config, ['operation']);
        const operation = config.operation!;
        if (!Object.hasOwn(arithmeticAdaptations, operation)) {
            throw new GeneratorValidationError(generatorId, 'Expected one of the four arithmetic operations.');
        }
        const variants = arithmeticAdaptations[operation];
        const [strategy, candidates] = variants[Math.floor(random() * variants.length)]!;
        const operands = candidates[Math.floor(random() * candidates.length)]!;
        const data = buildArithmeticAdaptiveStrategy(strategy, [...operands]);
        if (!data) throw new GeneratorValidationError(generatorId, 'The selected operands have no exact adaptation.');
        return {data};
    }
}
