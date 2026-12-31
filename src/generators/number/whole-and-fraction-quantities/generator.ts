import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {WholeAndFractionQuantityProblem} from '../../../types/problems.ts';
import {type WholeAndFractionQuantitiesGeneratorConfig, WholeAndFractionQuantitiesGeneratorSchema} from './spec.ts';

const contexts = ['planting', 'decorating', 'baking'] as const;
const parts = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]] as const;

export class WholeAndFractionQuantitiesGenerator implements ProblemGenerator<WholeAndFractionQuantityProblem, WholeAndFractionQuantitiesGeneratorConfig> {
    type = 'measurement' as const;
    schema = WholeAndFractionQuantitiesGeneratorSchema;

    generate(): ProblemStub<WholeAndFractionQuantityProblem> {
        const context = contexts[Math.floor(random() * contexts.length)]!;
        const count = 4 + Math.floor(random() * 6);
        const [usedParts, equalParts] = parts[Math.floor(random() * parts.length)]!;
        return {data: {kind: 'whole-and-fraction-quantity', context, count, usedParts, equalParts}};
    }
}
