import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ArithmeticErrorRepairProblem} from '../../../types/problems.ts';
import {arithmeticErrorTraceDomain} from './domain.ts';
import {type ArithmeticErrorTracesGeneratorConfig, ArithmeticErrorTracesGeneratorSchema, spec} from './spec.ts';

export class ArithmeticErrorTracesGenerator implements ProblemGenerator<ArithmeticErrorRepairProblem, ArithmeticErrorTracesGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = ArithmeticErrorTracesGeneratorSchema;
    readonly spec = spec;

    generate(config: ArithmeticErrorTracesGeneratorConfig): ProblemStub<ArithmeticErrorRepairProblem> {
        validateConfigFields('arithmetic-error-traces', config, ['operation']);
        const domain = arithmeticErrorTraceDomain(config.operation!);
        if (!domain?.length) throw new GeneratorValidationError('arithmetic-error-traces', 'Expected a supported error-trace operation.');
        return {data: structuredClone(domain[Math.floor(random() * domain.length)]!)};
    }
}
