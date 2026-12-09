import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {ContextualInequalityProblem} from '../../../types/contextual-solution-problems.ts';
import {ContextualAffineInequalitiesGeneratorSchema, type ContextualAffineInequalitiesGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class ContextualAffineInequalitiesGenerator implements ProblemGenerator<ContextualInequalityProblem, ContextualAffineInequalitiesGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = ContextualAffineInequalitiesGeneratorSchema;

    generate() {
        const initial = integer(3, 14), perItem = integer(2, 7), amount = integer(5, 23);
        const inclusive = random() < 0.5;
        const remainder = random() < 0.5 ? 0 : integer(1, perItem - 1);
        const budget = initial + perItem * amount + remainder;
        const maximum = amount - (!inclusive && remainder === 0 ? 1 : 0);
        return {data: {initial, perItem, budget, inclusive, amount, remainder, maximum}};
    }
}
