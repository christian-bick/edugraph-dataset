import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {ArithmeticRecurrencePatternProblem} from '../../../types/problems.ts';
import {patternDomain} from './domain.ts';
import {ArithmeticPatternsGeneratorConfig, ArithmeticPatternsGeneratorSchema, spec} from './spec.ts';

export class ArithmeticPatternsGenerator implements ProblemGenerator<ArithmeticRecurrencePatternProblem, ArithmeticPatternsGeneratorConfig> {
    readonly spec = spec;
    type: AbstractProblem['type'] = 'arithmetic';
    schema = ArithmeticPatternsGeneratorSchema;

    generate(config: ArithmeticPatternsGeneratorConfig): ProblemStub<ArithmeticRecurrencePatternProblem> | null {
        validateConfigFields('arithmetic-patterns', config, ['profile']);
        const {operation, property, range, transitions} = config.profile!;
        const domain = patternDomain(operation, property, range);
        const choice = transitions[Math.floor(random() * transitions.length)];
        if (!choice || !domain[choice.index]) return null;
        const data = structuredClone(domain[choice.index]!);
        if (choice.selectedTermIndex !== undefined) data.selectedTermIndex = choice.selectedTermIndex;
        return {data};
    }
}
