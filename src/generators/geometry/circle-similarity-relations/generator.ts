import {random} from '../../../lib/random.ts';
import {circleSimilarity} from '../../../types/circle-theorem-problems.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {CircleSimilarityProblem} from '../../../types/problems.ts';
import {CircleSimilarityRelationsGeneratorSchema, type CircleSimilarityRelationsGeneratorConfig} from './spec.ts';

const integer = (limit: number) => Math.floor(random() * limit);
export class CircleSimilarityRelationsGenerator implements ProblemGenerator<CircleSimilarityProblem, CircleSimilarityRelationsGeneratorConfig> {
    readonly type = 'shape' as const;
    readonly schema = CircleSimilarityRelationsGeneratorSchema;
    generate() {
        return {data: circleSimilarity([[integer(4), integer(4)], [7 + integer(4), 2 + integer(4)]],
            [2 + integer(4), 2 + integer(4)])};
    }
}
