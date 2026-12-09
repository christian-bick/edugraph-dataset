import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {BinomialExpansionProblem} from '../../../types/problems.ts';
import {binomialTerms} from '../../../types/problem-guards/binomial-expansion.ts';
import {BinomialExpansionsGeneratorSchema, type BinomialExpansionsGeneratorConfig} from './spec.ts';

const draw = (count: number) => Math.floor(random() * count);

export class BinomialExpansionsGenerator implements ProblemGenerator<BinomialExpansionProblem, BinomialExpansionsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = BinomialExpansionsGeneratorSchema;

    generate(config: BinomialExpansionsGeneratorConfig): ProblemStub<BinomialExpansionProblem> {
        validateConfigFields('binomial-expansions', config, []);
        const power = 2 + draw(4);
        const first = {coefficient: 1 + draw(3), symbol: 'x'} as const;
        const second = {coefficient: (1 + draw(3)) * (draw(2) ? -1 : 1), symbol: 'y'} as const;
        return {data: {power, first, second, terms: binomialTerms(power, first.coefficient, second.coefficient)}};
    }
}
