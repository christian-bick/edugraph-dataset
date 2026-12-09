import {validateConfigFields} from '../../../lib/errors.ts';
import type {PlaneVector} from '../../../types/geometric-vector-pair-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {AppliedVectorQuantityProblem} from '../../../types/problems.ts';
import {appliedVectorQuantity} from '../../../types/problem-guards/vector-quantity.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {AppliedVectorQuantitiesGeneratorSchema, type AppliedVectorQuantitiesGeneratorConfig} from './spec.ts';

export class AppliedVectorQuantitiesGenerator implements ProblemGenerator<AppliedVectorQuantityProblem, AppliedVectorQuantitiesGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = AppliedVectorQuantitiesGeneratorSchema;
    generate(config: AppliedVectorQuantitiesGeneratorConfig): ProblemStub<AppliedVectorQuantityProblem> {
        validateConfigFields('applied-vector-quantities', config, []);
        const context = pick(['ferry-current', 'aircraft-wind', 'two-pulls', 'hiking-legs'] as const);
        const [dx, dy] = pick([[3, 4], [4, 3], [5, 0], [0, 5]] as const);
        const scale = randomInteger(1, 3);
        const result: PlaneVector = [(dx * scale * pick([-1, 1])) || 0, (dy * scale * pick([-1, 1])) || 0];
        const contribution: PlaneVector = pick([[0, 2], [-2, 0], [1, -2], [2, 1], [-1, 2]] as const);
        const sign = context === 'aircraft-wind' ? 1 : -1;
        const known: PlaneVector = [result[0] + sign * contribution[0], result[1] + sign * contribution[1]];
        return {data: appliedVectorQuantity(context, known, contribution)};
    }
}
