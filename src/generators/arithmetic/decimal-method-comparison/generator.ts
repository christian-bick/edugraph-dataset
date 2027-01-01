import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {DecimalMethodComparisonProblem} from '../../../types/problems.ts';
import {columnMethodComparison, divisionMethodComparison, multiplicationMethodComparison} from '../decimal-method-work.ts';
import {type DecimalMethodComparisonGeneratorConfig, DecimalMethodComparisonGeneratorSchema} from './spec.ts';

const generatorId = 'decimal-method-comparison';

export class DecimalMethodComparisonGenerator implements ProblemGenerator<DecimalMethodComparisonProblem, DecimalMethodComparisonGeneratorConfig> {
    readonly type = 'arithmetic' as const;
    readonly schema = DecimalMethodComparisonGeneratorSchema;

    generate(config: DecimalMethodComparisonGeneratorConfig): ProblemStub<DecimalMethodComparisonProblem> {
        validateConfigFields(generatorId, config, ['operation']);
        switch (config.operation) {
            case 'addition':
            case 'subtraction':
                return {data: columnMethodComparison(config.operation)};
            case 'multiplication':
                return {data: multiplicationMethodComparison()};
            case 'division':
                return {data: divisionMethodComparison()};
            default:
                throw new GeneratorValidationError(generatorId, 'Choose a supported decimal calculation.');
        }
    }
}
