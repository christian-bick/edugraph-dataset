import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PrimeFactorizationProblem} from '../../../types/problems.ts';
import {type PrimeFactorizationGeneratorConfig, PrimeFactorizationGeneratorSchema} from './spec.ts';

const products = [
    [2, 2, 3], [2, 2, 2, 2], [2, 3, 3], [2, 2, 5], [2, 2, 2, 3], [3, 3, 3], [2, 2, 7],
    [2, 2, 3, 3], [2, 2, 2, 5], [3, 3, 5], [2, 5, 5], [2, 2, 3, 5], [3, 3, 7], [3, 5, 5], [2, 7, 7]
] as const;

export class PrimeFactorizationGenerator implements ProblemGenerator<PrimeFactorizationProblem, PrimeFactorizationGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = PrimeFactorizationGeneratorSchema;

    generate(): ProblemStub<PrimeFactorizationProblem> {
        const factors = [...products[Math.floor(random() * products.length)]!];
        const composite = factors.reduce((product, factor) => product * factor, 1);
        return {data: {kind: 'prime-factorization', composite, factors}};
    }
}
