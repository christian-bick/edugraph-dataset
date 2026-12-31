import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {EqualValueExpressionProblem} from '../../../types/problems.ts';
import {commonValues, equalValueExpressions} from './domain.ts';
import {type EqualValueExpressionsGeneratorConfig, EqualValueExpressionsGeneratorSchema, spec} from './spec.ts';

export class EqualValueExpressionsGenerator implements ProblemGenerator<EqualValueExpressionProblem, EqualValueExpressionsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = EqualValueExpressionsGeneratorSchema;
    readonly spec = spec;

    generate(_config: EqualValueExpressionsGeneratorConfig): ProblemStub<EqualValueExpressionProblem> {
        const value = commonValues[Math.floor(random() * commonValues.length)]!;
        return {data: equalValueExpressions(value)};
    }
}
