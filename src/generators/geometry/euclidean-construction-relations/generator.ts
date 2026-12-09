import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {EuclideanConstructionProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {construct} from './constructions.ts';
import {
    constructionKinds,
    EuclideanConstructionRelationsGeneratorSchema,
    type EuclideanConstructionRelationsGeneratorConfig as Config
} from './spec.ts';

const id = 'euclidean-construction-relations';
export class EuclideanConstructionRelationsGenerator implements ProblemGenerator<EuclideanConstructionProblem, Config> {
    type: AbstractProblem['type'] = 'shape';
    schema = EuclideanConstructionRelationsGeneratorSchema;
    generate(config: Config): ProblemStub<EuclideanConstructionProblem> {
        validateConfigFields(id, config, ['result', 'method']);
        const {result, method} = config;
        if (!result || !constructionKinds.includes(result) || (method !== 'fold' && method !== 'straightedge-compass'))
            throw new GeneratorValidationError(id, 'Unknown construction or method.');
        if (method === 'fold' && (result === 'incircle' || result === 'circumcircle' || result === 'exterior-tangent'))
            throw new GeneratorValidationError(id, 'This construction uses straightedge and compass operations.');
        return {
            data: construct(
                result,
                method,
                pick([2.5, 3, 3.5, 4, 4.5, 5]),
                pick([true, false]),
                pick([
                    [1, 0],
                    [12 / 13, 5 / 13],
                    [12 / 13, -5 / 13],
                    [24 / 25, 7 / 25],
                    [24 / 25, -7 / 25]
                ] as const),
                pick([
                    [3 / 5, 4 / 5],
                    [4 / 5, 3 / 5],
                    [-3 / 5, 4 / 5],
                    [5 / 13, 12 / 13]
                ] as const)
            )
        };
    }
}
export default new EuclideanConstructionRelationsGenerator();
